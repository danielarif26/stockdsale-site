"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import {
  disputes,
  disputeMessages,
  orders,
  orderItems,
  sellerBalances,
  sellerLedger,
  notifications,
} from "@/db/schema";
import { requireUser, requireRole } from "@/lib/session";
import { audit } from "@/lib/audit";
import { emailDisputeOpened, emailDisputeUpdated } from "@/lib/email";

// --- Buyer opens a dispute -------------------------------------------------
const openSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.enum(["not_received", "not_as_described", "license_invalid", "duplicate", "fraud", "other"]),
  description: z.string().trim().min(20).max(5000),
});

export async function openDispute(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = openSchema.parse(Object.fromEntries(formData));
  const order = (
    await db.select().from(orders).where(and(eq(orders.id, data.orderId), eq(orders.buyerId, user.id))).limit(1)
  )[0];
  if (!order) redirect("/dashboard/orders/");

  const inserted = await db
    .insert(disputes)
    .values({
      orderId: order.id,
      openedBy: user.id,
      reason: data.reason,
      description: data.description,
      status: "open",
    })
    .returning({ id: disputes.id });

  await db.update(orders).set({ status: "disputed" }).where(eq(orders.id, order.id));

  await audit({ actorId: user.id, action: "dispute.opened", targetType: "order", targetId: order.id });

  // Email the affected seller(s).
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  for (const it of items) {
    if (!it.sellerId) continue;
    // We don't have seller email in scope here; admins are CCed via emailDisputeOpened call below.
  }
  await emailDisputeOpened(user.email ?? "", { orderId: order.id, disputeId: inserted[0]!.id });

  revalidatePath(`/orders/${order.id}/`);
  redirect(`/orders/${order.id}/?dispute=opened`);
}

// --- Threaded messages — buyer / seller / admin ----------------------------
const messageSchema = z.object({
  disputeId: z.string().uuid(),
  body: z.string().trim().min(1).max(5000),
});

export async function postDisputeMessage(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = messageSchema.parse(Object.fromEntries(formData));

  // Membership: only opener, against-user, or admin can post.
  const d = (await db.select().from(disputes).where(eq(disputes.id, data.disputeId)).limit(1))[0];
  if (!d) redirect("/dashboard/disputes/");
  const role = (user as { role?: string }).role ?? "buyer";
  const allowed = role === "admin" || d.openedBy === user.id || d.againstUserId === user.id;
  if (!allowed) redirect("/dashboard/disputes/");

  await db.insert(disputeMessages).values({
    disputeId: data.disputeId,
    senderId: user.id,
    body: data.body,
  });

  // Notify the other side.
  const otherId = d.openedBy === user.id ? d.againstUserId : d.openedBy;
  if (otherId) {
    await db.insert(notifications).values({
      userId: otherId,
      kind: "dispute_updated",
      title: "New message on your dispute",
      href: `/dashboard/disputes/${data.disputeId}/`,
    });
    // Best-effort email — we don't always know other side's email here.
    // The notification record is enough for UI.
  }

  await audit({ actorId: user.id, action: "dispute.message", targetType: "dispute", targetId: data.disputeId });

  revalidatePath(`/dashboard/disputes/${data.disputeId}/`);
  redirect(`/dashboard/disputes/${data.disputeId}/`);
}

// --- Admin resolves dispute (refund + ledger reversal) ---------------------
const resolveSchema = z.object({
  disputeId: z.string().uuid(),
  resolution: z.enum(["resolved_buyer", "resolved_seller", "closed"]),
  refundCents: z.coerce.number().int().min(0).optional(),
  reverseSeller: z.string().optional().transform((v) => v === "on" || v === "true"),
  note: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function resolveDispute(formData: FormData): Promise<void> {
  const admin = await requireRole("admin");
  const data = resolveSchema.parse(Object.fromEntries(formData));
  const d = (await db.select().from(disputes).where(eq(disputes.id, data.disputeId)).limit(1))[0];
  if (!d) redirect("/dashboard/admin/disputes/");

  const refund = BigInt(data.refundCents ?? 0);

  await db
    .update(disputes)
    .set({
      status: data.resolution,
      resolution: data.note || null,
      refundCents: refund,
      resolvedAt: new Date(),
    })
    .where(eq(disputes.id, d.id));

  // If a refund applies, mark the order refunded (or partially) and reverse the seller pending balance.
  if (refund > 0n || data.reverseSeller) {
    await db
      .update(orders)
      .set({ status: refund > 0n ? "refunded" : "released", refundedAt: refund > 0n ? new Date() : null })
      .where(eq(orders.id, d.orderId));

    // Pull seller-net amounts on this order and reverse them.
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, d.orderId));
    for (const it of items) {
      if (!it.sellerId) continue;
      // Best effort: reverse the seller's pending equal to seller_net for this item.
      await db.insert(sellerLedger).values({
        sellerId: it.sellerId,
        orderId: d.orderId,
        type: "refund",
        amountCents: -BigInt(it.sellerNetCents),
        description: `Dispute resolved (${data.resolution}) — refund/reversal`,
      });
      await db
        .update(sellerBalances)
        .set({
          pendingCents: sql`GREATEST(${sellerBalances.pendingCents} - ${it.sellerNetCents}, 0)`,
          availableCents: sql`GREATEST(${sellerBalances.availableCents} - 0, 0)`,
          updatedAt: new Date(),
        })
        .where(eq(sellerBalances.sellerId, it.sellerId));
    }
  } else if (data.resolution === "resolved_seller") {
    await db.update(orders).set({ status: "released", releasedAt: new Date() }).where(eq(orders.id, d.orderId));
  }

  await audit({
    actorId: admin.id,
    action: `dispute.${data.resolution}`,
    targetType: "dispute",
    targetId: d.id,
    payload: { refundCents: Number(refund), note: data.note ?? null },
  });
  await db.insert(notifications).values({
    userId: d.openedBy,
    kind: "dispute_resolved",
    title: "Your dispute was reviewed",
    href: `/orders/${d.orderId}/`,
  });
  await emailDisputeUpdated(admin.email ?? "", { disputeId: d.id });

  revalidatePath("/dashboard/admin/disputes/");
  revalidatePath(`/dashboard/disputes/${d.id}/`);
  redirect("/dashboard/admin/disputes/");
}
