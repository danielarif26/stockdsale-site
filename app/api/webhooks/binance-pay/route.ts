/**
 * Binance Pay webhook receiver.
 *
 * Configure in your Binance Pay merchant dashboard:
 *   POST  https://stockdsale.com/api/webhooks/binance-pay
 *
 * On PAY_SUCCESS we:
 *   - mark the order paid
 *   - mark the matching payments row succeeded
 *   - if the product has a deliveryUrl, write a delivery row
 *   - email the buyer (TODO: needs full Resend template)
 *
 * Idempotent: webhook_events row enforces single processing per provider+id.
 *
 * NOTE: in production Binance Pay uses certificate-based signing. We verify
 * with HMAC-SHA512 against the merchant secret (V2 spec). If you switch to
 * certificate verification, swap `verifyWebhookSignature` only.
 */
import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { orders, payments, deliveries, orderItems, products, webhookEvents, users } from "@/db/schema";
import { verifyWebhookSignature } from "@/lib/binance-pay";
import { sendEmail, htmlBlock } from "@/lib/email";
import { shortId } from "@/lib/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BPayNotification = {
  bizType: string; // "PAY"
  bizId?: string | number; // Binance order id
  bizIdStr?: string;
  bizStatus: "PAY_SUCCESS" | "PAY_CLOSED" | "PAY_REFUND" | "REFUND_SUCCESS" | string;
  data: string; // JSON string with order data
};

type BPayInner = {
  merchantTradeNo: string;
  productName?: string;
  totalFee: string;
  currency: string;
  transactionId?: string;
  transactTime?: number;
  transactionTime?: number;
};

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const ts = req.headers.get("binancepay-timestamp");
  const nonceStr = req.headers.get("binancepay-nonce");
  const sig = req.headers.get("binancepay-signature");

  if (!verifyWebhookSignature({ body: raw, timestamp: ts, nonceStr, signature: sig })) {
    return NextResponse.json(
      { returnCode: "FAIL", returnMessage: "signature verification failed" },
      { status: 400 }
    );
  }

  let evt: BPayNotification;
  try {
    evt = JSON.parse(raw);
  } catch {
    return NextResponse.json({ returnCode: "FAIL", returnMessage: "bad json" }, { status: 400 });
  }

  let inner: BPayInner | null = null;
  try {
    inner = typeof evt.data === "string" ? JSON.parse(evt.data) : evt.data;
  } catch {
    return NextResponse.json({ returnCode: "FAIL", returnMessage: "bad data payload" }, { status: 400 });
  }
  if (!inner?.merchantTradeNo) {
    return NextResponse.json({ returnCode: "FAIL", returnMessage: "missing merchantTradeNo" }, { status: 400 });
  }

  // Idempotency
  const externalId = `${evt.bizIdStr ?? evt.bizId ?? inner.merchantTradeNo}:${evt.bizStatus}`;
  const recorded = await db
    .insert(webhookEvents)
    .values({
      provider: "binance_pay",
      externalId,
      type: evt.bizStatus,
      payload: evt as unknown as object,
    })
    .onConflictDoNothing({ target: [webhookEvents.provider, webhookEvents.externalId] })
    .returning({ id: webhookEvents.id });

  if (recorded.length === 0) {
    // Already processed — Binance retries with the same notification.
    return NextResponse.json({ returnCode: "SUCCESS", returnMessage: "already processed" });
  }

  // Locate order
  const orderRow = (
    await db.select().from(orders).where(eq(orders.paymentRef, inner.merchantTradeNo)).limit(1)
  )[0];
  if (!orderRow) {
    return NextResponse.json({ returnCode: "FAIL", returnMessage: "order not found" }, { status: 404 });
  }

  if (evt.bizStatus === "PAY_SUCCESS") {
    const paidAt = new Date();
    await db
      .update(orders)
      .set({ status: "paid", paidAt })
      .where(eq(orders.id, orderRow.id));

    await db
      .update(payments)
      .set({ status: "succeeded" })
      .where(eq(payments.orderId, orderRow.id));

    // Resolve order items + their products to deliver
    const itemsWithProducts = await db
      .select({
        itemId: orderItems.id,
        productTitle: products.title,
        deliveryMode: products.deliveryMode,
        deliveryUrl: products.deliveryUrl,
      })
      .from(orderItems)
      .leftJoin(products, eq(products.id, orderItems.productId))
      .where(eq(orderItems.orderId, orderRow.id));

    for (const it of itemsWithProducts) {
      const token = `${shortId(8)}${shortId(8)}`;
      const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14); // 14d
      await db.insert(deliveries).values({
        orderItemId: it.itemId,
        kind: it.deliveryMode === "external_url" ? "url" : "manual",
        payload: { url: it.deliveryUrl ?? null, productTitle: it.productTitle } as object,
        downloadToken: token,
        expiresAt: expires,
      });
    }

    await db
      .update(orders)
      .set({ status: "delivered", deliveredAt: new Date() })
      .where(eq(orders.id, orderRow.id));

    // Buyer email (best-effort)
    const buyer = (
      await db.select().from(users).where(eq(users.id, orderRow.buyerId)).limit(1)
    )[0];
    if (buyer?.email) {
      await sendEmail({
        template: "payment_approved",
        to: buyer.email,
        subject: `Your Stockd order is ready (${orderRow.id.slice(0, 8)})`,
        html: htmlBlock({
          heading: "Payment received — order delivered",
          body: `<p>Thanks ${buyer.name ?? ""}. Your order is paid.</p><p><a href="https://stockdsale.com/orders/${orderRow.id}/">View order &rarr;</a></p>`,
        }),
      });
    }
  } else if (evt.bizStatus === "PAY_CLOSED") {
    await db
      .update(orders)
      .set({ status: "cancelled" })
      .where(eq(orders.id, orderRow.id));
  } else if (evt.bizStatus === "REFUND_SUCCESS") {
    await db
      .update(orders)
      .set({ status: "refunded", refundedAt: new Date() })
      .where(eq(orders.id, orderRow.id));
    await db
      .update(payments)
      .set({ status: "refunded" })
      .where(eq(payments.orderId, orderRow.id));
  }

  await db
    .update(webhookEvents)
    .set({ processedAt: new Date() })
    .where(eq(webhookEvents.id, recorded[0]!.id));

  return NextResponse.json({ returnCode: "SUCCESS", returnMessage: "ok" });
}
