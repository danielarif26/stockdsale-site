"use server";

/**
 * Checkout server action.
 * 1) Pull the live product from DB.
 * 2) Create a local order in `pending` + an order_item row.
 * 3) Create the Binance Pay order, persist `prepayId` + `payments` row.
 * 4) Redirect to the Binance Pay universal checkout URL.
 */
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db } from "@/db/client";
import { orders, orderItems, payments, products } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { createOrder, isConfigured as binanceConfigured } from "@/lib/binance-pay";
import { SITE_URL } from "@/lib/site";
import { shortId } from "@/lib/slug";

const COMMISSION_BPS_DEFAULT = 1000; // 10%

export async function startBinanceCheckout(formData: FormData): Promise<void> {
  const user = await requireUser();
  const slug = (formData.get("slug") ?? "").toString();
  if (!slug) redirect("/browse/");

  // Load live product
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "live")))
    .limit(1);
  const product = rows[0];
  if (!product) redirect(`/p/${slug}/?err=not_live`);

  // Local order
  const subtotal = Number(product.priceCents);
  const merchantTradeNo = `SD${Date.now()}${shortId(8)}`.slice(0, 32);

  const inserted = await db
    .insert(orders)
    .values({
      buyerId: user.id,
      status: "pending",
      subtotalCents: BigInt(subtotal),
      totalCents: BigInt(subtotal),
      paymentProvider: "binance_pay",
      paymentRef: merchantTradeNo,
      currency: product.currency,
    })
    .returning({ id: orders.id });

  const orderId = inserted[0]!.id;

  const commission = Math.round(subtotal * (COMMISSION_BPS_DEFAULT / 10000));
  await db.insert(orderItems).values({
    orderId,
    productId: product.id,
    sellerId: product.sellerId ?? null,
    unitPriceCents: BigInt(subtotal),
    commissionBps: COMMISSION_BPS_DEFAULT,
    commissionCents: BigInt(commission),
    sellerNetCents: BigInt(subtotal - commission),
  });

  if (!binanceConfigured()) {
    // Without keys we can still hand the user a "your order is recorded" page.
    redirect(`/orders/${orderId}/?err=binance_pay_not_configured`);
  }

  const result = await createOrder({
    merchantTradeNo,
    totalAmount: (subtotal / 100).toFixed(2),
    currency: product.currency,
    productName: product.title,
    productDetail: product.subtitle ?? product.title,
    buyerEmail: user.email ?? undefined,
    returnUrl: `${SITE_URL}/orders/${orderId}/?paid=1`,
    cancelUrl: `${SITE_URL}/orders/${orderId}/?canceled=1`,
  });

  if (!result.ok) {
    console.error("[checkout] binance error", result.error, result.details);
    redirect(`/orders/${orderId}/?err=${encodeURIComponent(result.error)}`);
  }

  await db.insert(payments).values({
    orderId,
    provider: "binance_pay",
    providerRef: result.data.prepayId,
    amountCents: BigInt(subtotal),
    currency: product.currency,
    status: "requires_action",
    rawPayload: result.data as unknown as object,
  });

  redirect(result.data.universalUrl ?? result.data.checkoutUrl);
}
