import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { orders, paypalPayments, payments, orderItems, sellerBalances, sellerLedger, notifications } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { capturePaypalOrder } from "@/lib/paypal";
import { getPayoutSettings } from "@/lib/settings";
import { emailPaymentApproved } from "@/lib/email";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type Props = { params: { id: string }; searchParams: { token?: string } };

export default async function PaypalReturnPage({ params, searchParams }: Props) {
  const user = await requireUser();
  if (!searchParams.token) redirect(`/orders/${params.id}/?err=missing_token`);

  const pp = (await db.select().from(paypalPayments).where(eq(paypalPayments.providerOrderId, searchParams.token)).limit(1))[0];
  if (!pp || pp.orderId !== params.id) redirect(`/orders/${params.id}/?err=paypal_not_found`);

  const order = (await db.select().from(orders).where(eq(orders.id, pp.orderId)).limit(1))[0];
  if (!order || order.buyerId !== user.id) redirect("/dashboard/orders/");

  const cap = await capturePaypalOrder(pp.providerOrderId);

  await db
    .update(paypalPayments)
    .set({
      status: cap.status === "COMPLETED" ? "completed" : cap.status === "PENDING" ? "approved" : "failed",
      captureId: cap.captureId ?? null,
      rawPayload: cap.raw as unknown as object,
    })
    .where(eq(paypalPayments.id, pp.id));

  if (cap.status !== "COMPLETED") {
    redirect(`/orders/${order.id}/?err=paypal_${cap.status.toLowerCase()}`);
  }

  // Mark paid + write ledger.
  await db
    .update(orders)
    .set({ status: "paid", paidAt: new Date(), paymentProvider: "paypal", paymentRef: cap.captureId ?? pp.providerOrderId })
    .where(eq(orders.id, order.id));

  await db.insert(payments).values({
    orderId: order.id,
    provider: "paypal",
    providerRef: cap.captureId ?? pp.providerOrderId,
    amountCents: pp.fiatAmountCents,
    currency: pp.fiatCurrency,
    status: "succeeded",
    rawPayload: cap.raw as unknown as object,
  });

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const payout = await getPayoutSettings();
  const availableAt = new Date(Date.now() + payout.holdDays * 24 * 60 * 60 * 1000);

  for (const it of items) {
    if (!it.sellerId) continue;
    await db.insert(sellerLedger).values({
      sellerId: it.sellerId,
      orderId: order.id,
      type: "sale_pending",
      amountCents: it.sellerNetCents,
      description: `Order ${order.id.slice(0, 8)} sale (pending) — PayPal`,
      availableAt,
    });
    await db
      .insert(sellerBalances)
      .values({
        sellerId: it.sellerId,
        pendingCents: it.sellerNetCents,
        availableCents: 0n,
        lifetimeEarnedCents: it.sellerNetCents,
      })
      .onConflictDoUpdate({
        target: sellerBalances.sellerId,
        set: {
          pendingCents: sql`${sellerBalances.pendingCents} + ${it.sellerNetCents}`,
          lifetimeEarnedCents: sql`${sellerBalances.lifetimeEarnedCents} + ${it.sellerNetCents}`,
          updatedAt: new Date(),
        },
      });
  }

  await db.insert(notifications).values({
    userId: order.buyerId,
    kind: "order_paid",
    title: "Payment received — your order is being delivered.",
    href: `/orders/${order.id}/`,
  });

  if (user.email) await emailPaymentApproved(user.email, { orderId: order.id });
  await audit({ actorId: user.id, action: "paypal.captured", targetType: "order", targetId: order.id });

  redirect(`/orders/${order.id}/?paid=1`);
}
