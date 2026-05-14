"use server";

/**
 * PayPal checkout (BETA).
 * Admin must enable in /dashboard/admin/settings/ AND env vars must be set.
 * Buyer pays into the platform PayPal account; sellers receive payout later.
 */
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { orders, orderItems, products, paypalPayments } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { getFeeSettings, getPayPalSettings } from "@/lib/settings";
import { computeFees } from "@/lib/fees";
import { paypalConfigured, createPaypalOrder } from "@/lib/paypal";
import { SITE_URL } from "@/lib/site";
import { shortId } from "@/lib/slug";

const startSchema = z.object({ slug: z.string().min(1) });

export async function startPaypalCheckout(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = startSchema.parse(Object.fromEntries(formData));

  const paypalSettings = await getPayPalSettings();
  if (!paypalSettings.enabled || !paypalConfigured) {
    redirect(`/p/${data.slug}/checkout/?err=paypal_off`);
  }

  const product = (
    await db.select().from(products).where(and(eq(products.slug, data.slug), eq(products.status, "live"))).limit(1)
  )[0];
  if (!product) redirect(`/p/${data.slug}/?err=not_live`);

  const fees = await getFeeSettings();
  const breakdown = computeFees(Number(product.priceCents), fees);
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
      paymentProvider: "paypal",
      paymentRef: merchantTradeNo,
    })
    .returning({ id: orders.id });
  const orderId = inserted[0]!.id;

  await db.insert(orderItems).values({
    orderId,
    productId: product.id,
    sellerId: product.sellerId ?? null,
    unitPriceCents: BigInt(breakdown.subtotalCents),
    commissionBps: 1000,
    commissionCents: BigInt(breakdown.platformCommissionCents),
    sellerNetCents: BigInt(breakdown.sellerNetCents),
  });

  try {
    const ppOrder = await createPaypalOrder({
      amountUsd: (breakdown.buyerTotalCents / 100).toFixed(2),
      invoiceId: orderId,
      description: product.title,
      returnUrl: `${SITE_URL}/orders/${orderId}/pay/paypal/return/`,
      cancelUrl: `${SITE_URL}/orders/${orderId}/?canceled=1`,
    });

    await db.insert(paypalPayments).values({
      orderId,
      providerOrderId: ppOrder.id,
      fiatAmountCents: BigInt(breakdown.buyerTotalCents),
      fiatCurrency: product.currency,
      status: "created",
    });

    redirect(ppOrder.approveUrl);
  } catch (err) {
    console.error("[paypal-checkout]", err);
    redirect(`/orders/${orderId}/?err=${encodeURIComponent((err as Error).message)}`);
  }
}
