"use server";

import { eq, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import {
  payoutRequests,
  sellerBalances,
  sellers,
  sellerLedger,
  auditLog,
  notifications,
} from "@/db/schema";
import { requireRole, requireUser } from "@/lib/session";
import { getPayoutSettings } from "@/lib/settings";

// --- Seller: request a payout ---
const requestSchema = z.object({
  amountCents: z.coerce.number().int().min(1),
  method: z.enum(["paypal", "usdt_trc20", "usdt_erc20", "bank_manual", "custom"]),
  destination: z.string().trim().min(3).max(500),
});

export async function requestPayout(formData: FormData): Promise<void> {
  const user = await requireUser();
  const data = requestSchema.parse(Object.fromEntries(formData));
  const seller = (await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1))[0];
  if (!seller) redirect("/dashboard/seller/");

  const balance = (
    await db.select().from(sellerBalances).where(eq(sellerBalances.sellerId, seller.id)).limit(1)
  )[0];
  const available = Number(balance?.availableCents ?? 0n);
  const settings = await getPayoutSettings();
  if (data.amountCents > available) {
    redirect("/dashboard/seller/payouts/?err=insufficient");
  }
  if (data.amountCents < settings.minPayoutCents) {
    redirect("/dashboard/seller/payouts/?err=below_min");
  }
  if (!settings.enabledMethods.includes(data.method)) {
    redirect("/dashboard/seller/payouts/?err=method_disabled");
  }

  await db.insert(payoutRequests).values({
    sellerId: seller.id,
    amountCents: BigInt(data.amountCents),
    method: data.method,
    destination: data.destination,
    status: "pending",
  });

  revalidatePath("/dashboard/seller/payouts/");
  revalidatePath("/dashboard/admin/payouts/");
  redirect("/dashboard/seller/payouts/?ok=submitted");
}

// --- Admin: approve / reject / mark paid ---
const decideSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(["approve", "reject", "mark_paid"]),
  txid: z.string().trim().max(200).optional().or(z.literal("")),
  adminNote: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function decidePayout(formData: FormData): Promise<void> {
  const admin = await requireRole("admin");
  const data = decideSchema.parse(Object.fromEntries(formData));
  const req = (
    await db.select().from(payoutRequests).where(eq(payoutRequests.id, data.requestId)).limit(1)
  )[0];
  if (!req) redirect("/dashboard/admin/payouts/");

  if (data.decision === "approve") {
    await db
      .update(payoutRequests)
      .set({ status: "approved", decidedBy: admin.id, decidedAt: new Date(), adminNote: data.adminNote || null })
      .where(eq(payoutRequests.id, req.id));
  } else if (data.decision === "reject") {
    await db
      .update(payoutRequests)
      .set({ status: "rejected", decidedBy: admin.id, decidedAt: new Date(), adminNote: data.adminNote || null })
      .where(eq(payoutRequests.id, req.id));
  } else if (data.decision === "mark_paid") {
    await db
      .update(payoutRequests)
      .set({ status: "paid", paidAt: new Date(), txid: data.txid || null, adminNote: data.adminNote || null })
      .where(eq(payoutRequests.id, req.id));

    // Move from available → lifetime_paid in balance, add ledger entry.
    await db
      .update(sellerBalances)
      .set({
        availableCents: sql`${sellerBalances.availableCents} - ${req.amountCents}`,
        lifetimePaidCents: sql`${sellerBalances.lifetimePaidCents} + ${req.amountCents}`,
        updatedAt: new Date(),
      })
      .where(eq(sellerBalances.sellerId, req.sellerId));

    await db.insert(sellerLedger).values({
      sellerId: req.sellerId,
      type: "payout",
      amountCents: -BigInt(req.amountCents),
      description: `Payout via ${req.method} — ${data.txid ?? "manual"}`,
    });

    const seller = (await db.select().from(sellers).where(eq(sellers.id, req.sellerId)).limit(1))[0];
    if (seller) {
      await db.insert(notifications).values({
        userId: seller.userId,
        kind: "payout_paid",
        title: "Payout sent",
        body: `${(Number(req.amountCents) / 100).toFixed(2)} via ${req.method}.`,
        href: "/dashboard/seller/payouts/",
      });
    }
  }

  await db.insert(auditLog).values({
    actorId: admin.id,
    action: `payout.${data.decision}`,
    targetType: "payout_request",
    targetId: req.id,
  });

  revalidatePath("/dashboard/admin/payouts/");
  revalidatePath("/dashboard/seller/payouts/");
  redirect("/dashboard/admin/payouts/");
}
