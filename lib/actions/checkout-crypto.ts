"use server";

/**
 * Crypto checkout (manual verification).
 *
 *  1. Buyer chooses a wallet from /orders/[id]/pay/
 *  2. We create a `crypto_payments` row, snapshot the rate, and redirect
 *     to /orders/[id]/pay/crypto/?cp=<id>
 *  3. Buyer pays, uploads txhash + screenshot.
 *  4. Admin verifies in /dashboard/admin/crypto-payments/.
 */
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { cryptoPayments, cryptoWallets, orders, products, orderItems } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { getFeeSettings } from "@/lib/settings";
import { computeFees } from "@/lib/fees";
import { shortId } from "@/lib/slug";

const COMMISSION_BPS_FALLBACK = 1000;

// Coingecko-compatible mini fetch — best-effort. If it fails, we skip the snapshot
// (admin can still verify manually). Caller never blocks.
async function rateUSD(symbol: string): Promise<{ price: number; source: string } | null> {
  try {
    const id =
      symbol === "USDT" ? "tether" :
      symbol === "BTC" ? "bitcoin" :
      symbol === "ETH" ? "ethereum" :
      symbol === "BNB" ? "binancecoin" :
      symbol === "SOL" ? "solana" :
      symbol === "LTC" ? "litecoin" :
      symbol === "MATIC" ? "matic-network" : null;
    if (!id) return null;
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`,
      { cache: "no-store" }
    );
    const json: Record<string, { usd: number }> = await res.json();
    const price = json[id]?.usd;
    if (!price) return null;
    return { price, source: "coingecko" };
  } catch {
    return null;
  }
}

const startSchema = z.object({
  slug: z.string().min(1),
  walletId: z.string().uuid(),
});

export async function startCryptoCheckout(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = startSchema.parse(Object.fromEntries(formData));

  const product = (
    await db
      .select()
      .from(products)
      .where(and(eq(products.slug, data.slug), eq(products.status, "live")))
      .limit(1)
  )[0];
  if (!product) redirect(`/p/${data.slug}/?err=not_live`);

  const wallet = (
    await db
      .select()
      .from(cryptoWallets)
      .where(and(eq(cryptoWallets.id, data.walletId), eq(cryptoWallets.isActive, true)))
      .limit(1)
  )[0];
  if (!wallet) redirect(`/p/${data.slug}/?err=wallet_off`);

  // Fees
  const feeSettings = await getFeeSettings();
  const breakdown = computeFees(Number(product.priceCents), feeSettings);

  // Local order
  const merchantTradeNo = `SD${Date.now()}${shortId(8)}`.slice(0, 32);
  const inserted = await db
    .insert(orders)
    .values({
      buyerId: user.id,
      status: "pending",
      subtotalCents: BigInt(breakdown.subtotalCents),
      feeCents: BigInt(breakdown.buyerServiceFeeCents),
      totalCents: BigInt(breakdown.buyerTotalCents),
      currency: product.currency,
      paymentProvider: "crypto",
      paymentRef: merchantTradeNo,
    })
    .returning({ id: orders.id });
  const orderId = inserted[0]!.id;

  await db.insert(orderItems).values({
    orderId,
    productId: product.id,
    sellerId: product.sellerId ?? null,
    unitPriceCents: BigInt(breakdown.subtotalCents),
    commissionBps: COMMISSION_BPS_FALLBACK,
    commissionCents: BigInt(breakdown.platformCommissionCents),
    sellerNetCents: BigInt(breakdown.sellerNetCents),
  });

  // Rate snapshot
  const rate = await rateUSD(wallet.currency);
  const fiatAmount = breakdown.buyerTotalCents;
  const cryptoAmount = rate ? (fiatAmount / 100 / rate.price).toFixed(8) : null;

  const expiresAt = new Date(Date.now() + wallet.expiryMinutes * 60_000);

  const cp = await db
    .insert(cryptoPayments)
    .values({
      orderId,
      walletId: wallet.id,
      currency: wallet.currency,
      network: wallet.network,
      address: wallet.address,
      fiatAmountCents: BigInt(fiatAmount),
      fiatCurrency: product.currency,
      cryptoAmount: cryptoAmount ?? undefined,
      rateSnapshot: rate ? rate.price.toString() : undefined,
      rateSource: rate?.source ?? null,
      status: "awaiting_payment",
      expiresAt,
    })
    .returning({ id: cryptoPayments.id });

  redirect(`/orders/${orderId}/pay/crypto/?cp=${cp[0]!.id}`);
}
