"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { sellers, kycDocuments, notifications } from "@/db/schema";
import { requireRole, requireUser } from "@/lib/session";
import { audit } from "@/lib/audit";

const submitSchema = z.object({
  legalName: z.string().trim().min(2).max(120),
  businessName: z.string().trim().max(120).optional().or(z.literal("")),
  kycCountry: z.string().trim().min(2).max(80),
  kycEmail: z.string().trim().email().max(320),
  kycPayoutMethod: z.enum(["paypal", "usdt_trc20", "usdt_erc20", "bank_manual", "custom"]),
  kycPayoutAddress: z.string().trim().min(3).max(500),
  kycSocialUrl: z.string().trim().url().optional().or(z.literal("")),
  kycProofSource: z.string().trim().max(2000).optional().or(z.literal("")),
  docUrls: z.string().trim().max(4000).optional().or(z.literal("")),
});

export async function submitVerification(formData: FormData): Promise<void> {
  const user = await requireUser();
  const role = (user as { role?: string }).role ?? "buyer";
  if (role !== "seller" && role !== "admin") redirect("/dashboard/seller/");

  const data = submitSchema.parse(Object.fromEntries(formData));
  const seller = (await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1))[0];
  if (!seller) redirect("/dashboard/seller/");

  await db
    .update(sellers)
    .set({
      legalName: data.legalName,
      businessName: data.businessName || null,
      kycCountry: data.kycCountry,
      kycEmail: data.kycEmail,
      kycPayoutMethod: data.kycPayoutMethod,
      kycPayoutAddress: data.kycPayoutAddress,
      kycSocialUrl: data.kycSocialUrl || null,
      kycProofSource: data.kycProofSource || null,
      kycStatus: "pending",
      kycSubmittedAt: new Date(),
    })
    .where(eq(sellers.id, seller.id));

  // FormData carries one or many "docUrls" entries from FileUploader hidden inputs.
  const urls = formData.getAll("docUrls").map((v) => String(v).trim()).filter(Boolean);
  for (const url of urls) {
    await db.insert(kycDocuments).values({ sellerId: seller.id, kind: "other", url });
  }

  await audit({ actorId: user.id, action: "kyc.submitted", targetType: "seller", targetId: seller.id });
  revalidatePath("/dashboard/seller/verification/");
  revalidatePath("/dashboard/admin/sellers/");
  redirect("/dashboard/seller/verification/?ok=submitted");
}

const decideSchema = z.object({
  sellerId: z.string().uuid(),
  decision: z.enum(["approve", "reject", "needs_info", "suspend", "trust"]),
  note: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function decideVerification(formData: FormData): Promise<void> {
  const admin = await requireRole("admin");
  const data = decideSchema.parse(Object.fromEntries(formData));
  const seller = (await db.select().from(sellers).where(eq(sellers.id, data.sellerId)).limit(1))[0];
  if (!seller) redirect("/dashboard/admin/sellers/");

  const map = {
    approve: "verified",
    reject: "rejected",
    needs_info: "needs_info",
    suspend: "suspended",
    trust: "trusted",
  } as const;

  await db
    .update(sellers)
    .set({
      kycStatus: map[data.decision],
      kycReviewedAt: new Date(),
      kycReviewedBy: admin.id,
      kycAdminNote: data.note || null,
      tier: data.decision === "approve" || data.decision === "trust" ? Math.max(seller.tier, 1) : seller.tier,
    })
    .where(eq(sellers.id, seller.id));

  await db.insert(notifications).values({
    userId: seller.userId,
    kind: "kyc_decided",
    title: `Verification ${map[data.decision]}`,
    body: data.note || null,
    href: "/dashboard/seller/verification/",
  });

  await audit({
    actorId: admin.id,
    action: `kyc.${data.decision}`,
    targetType: "seller",
    targetId: seller.id,
    payload: { note: data.note ?? null },
  });

  revalidatePath("/dashboard/admin/sellers/");
  redirect("/dashboard/admin/sellers/");
}
