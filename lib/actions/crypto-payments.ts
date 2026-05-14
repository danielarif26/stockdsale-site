"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import {
  cryptoPayments,
  orders,
  orderItems,
  sellerLedger,
  sellerBalances,
  payments,
  auditLog,
  notifications,
} from "@/db/schema";
import { requireRole, requireUser } from "@/lib/session";
import { getPayoutSettings } from "@/lib/settings";
import { audit } from "@/lib/audit";
import { emailPaymentApproved, emailProductDelivered } from "@/lib/email";

// --- Buyer-side: submit txhash + screenshot ---
const submitSchema = z.object({
  paymentId: z.string().uuid(),
  txHash: z.string().trim().min(6).max(200),
  proofUrl: z.string().trim().url().optional().or(z.literal("")),
  buyerNote: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function submitCryptoProof(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = submitSchema.parse(Object.fromEntries(formData));

  const cp = (
    await db.select().from(cryptoPayments).where(eq(cryptoPayments.id, data.paymentId)).limit(1)
  )[0];
  if (!cp) redirect("/dashboard/orders/");

  const order = (await db.select().from(orders).where(eq(orders.id, cp.orderId)).limit(1))[0];
  if (!order || order.buyerId !== user.id) redirect("/dashboard/orders/");

  await db
    .update(cryptoPayments)
    .set({
      txHash: data.txHash,
      proofUrl: data.proofUrl || null,
      buyerNote: data.buyerNote || null,
      status: "awaiting_review",
    })
    .where(eq(cryptoPayments.id, cp.id));

  await db
    .update(orders)
    .set({ status: "pending" /* now under review */ })
    .where(eq(orders.id, order.id));

  redirect(`/orders/${order.id}/?submitted=1`);
}

// --- Admin-side: verify or reject ---
const decisionSchema = z.object({
  paymentId: z.string().uuid(),
  decision: z.enum(["verified", "rejected", "underpaid", "overpaid", "expired"]),
  adminNote: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function decideCryptoPayment(formData: FormData): Promise<void> {
  const admin = await requireRole("admin");
  const data = decisionSchema.parse(Object.fromEntries(formData));

  const cp = (
    await db.select().from(cryptoPayments).where(eq(cryptoPayments.id, data.paymentId)).limit(1)
  )[0];
  if (!cp) redirect("/dashboard/admin/crypto-payments/");

  await db
    .update(cryptoPayments)
    .set({
      status: data.decision,
      adminNote: data.adminNote || null,
      verifiedBy: admin.id,
      verifiedAt: new Date(),
    })
    .where(eq(cryptoPayments.id, cp.id));

  if (data.decision === "verified") {
    // Mark order paid + create payments row + write seller ledger
    await db
      .update(orders)
      .set({ status: "paid", paidAt: new Date(), paymentProvider: "crypto", paymentRef: cp.txHash })
      .where(eq(orders.id, cp.orderId));

    await db.insert(payments).values({
      orderId: cp.orderId,
      provider: "crypto",
      providerRef: cp.txHash ?? cp.id,
      amountCents: cp.fiatAmountCents,
      currency: cp.fiatCurrency,
      status: "succeeded",
      rawPayload: { walletId: cp.walletId, network: cp.network } as object,
    });

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, cp.orderId));
    const payout = await getPayoutSettings();
    const availableAt = new Date(Date.now() + payout.holdDays * 24 * 60 * 60 * 1000);

    for (const it of items) {
      if (!it.sellerId) continue;
      // Ledger: pending sale, becomes available after hold period.
      await db.insert(sellerLedger).values({
        sellerId: it.sellerId,
        orderId: cp.orderId,
        type: "sale_pending",
        amountCents: it.sellerNetCents,
        description: `Order ${cp.orderId.slice(0, 8)} sale (pending)`,
        availableAt,
      });
      // Update aggregated balance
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

    // Notify buyer + send emails
    const buyerOrder = (await db.select().from(orders).where(eq(orders.id, cp.orderId)).limit(1))[0];
    if (buyerOrder) {
      await db.insert(notifications).values({
        userId: buyerOrder.buyerId,
        kind: "order_paid",
        title: "Payment verified — your order is being delivered.",
        href: `/orders/${cp.orderId}/`,
      });
      const buyerEmailRow = (await db.select().from(__usersForEmail).where(eq(__usersForEmail.id, buyerOrder.buyerId)).limit(1))[0];
      if (buyerEmailRow?.email) {
        await emailPaymentApproved(buyerEmailRow.email, { orderId: cp.orderId });
        await emailProductDelivered(buyerEmailRow.email, { orderId: cp.orderId });
      }
    }
  }

  await audit({
    actorId: admin.id,
    action: `crypto_payment.${data.decision}`,
    targetType: "crypto_payment",
    targetId: cp.id,
    payload: { orderId: cp.orderId } as object,
  });

  revalidatePath("/dashboard/admin/crypto-payments/");
  revalidatePath(`/orders/${cp.orderId}/`);
  redirect("/dashboard/admin/crypto-payments/");
}

// Import users separately to avoid name collision with `users` table elsewhere.
import { users as __usersForEmail } from "@/db/schema";
