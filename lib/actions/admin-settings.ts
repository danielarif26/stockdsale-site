"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/session";
import { setSetting, type FeeSettings, type PayoutSettings, type PayPalSettings } from "@/lib/settings";

const feeSchema = z.object({
  sellerCommissionPct: z.coerce.number().min(0).max(50),
  buyerServiceFeePct: z.coerce.number().min(0).max(30),
  buyerServiceFeeFixedCents: z.coerce.number().int().min(0).max(5000),
  minBuyerFeeCents: z.coerce.number().int().min(0).max(99999),
  maxBuyerFeeCents: z.coerce.number().int().min(0).max(999999),
  minSellerCommissionCents: z.coerce.number().int().min(0).max(99999),
});

export async function saveFeeSettings(formData: FormData): Promise<void> {
  const user = await requireRole("admin");
  const parsed = feeSchema.parse(Object.fromEntries(formData));
  await setSetting("fees", parsed satisfies FeeSettings, user.id);
  revalidatePath("/dashboard/admin/settings/");
  redirect("/dashboard/admin/settings/?ok=fees");
}

const payoutSchema = z.object({
  holdDays: z.coerce.number().int().min(0).max(60),
  minPayoutCents: z.coerce.number().int().min(0).max(1_000_000),
  enabledMethods: z.string().transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)),
});

export async function savePayoutSettings(formData: FormData): Promise<void> {
  const user = await requireRole("admin");
  const parsed = payoutSchema.parse(Object.fromEntries(formData));
  await setSetting("payout", parsed satisfies PayoutSettings, user.id);
  revalidatePath("/dashboard/admin/settings/");
  redirect("/dashboard/admin/settings/?ok=payout");
}

const paypalSchema = z.object({
  enabled: z.string().optional().transform((v) => v === "on" || v === "true"),
  mode: z.enum(["sandbox", "live"]),
});

export async function savePayPalSettings(formData: FormData): Promise<void> {
  const user = await requireRole("admin");
  const parsed = paypalSchema.parse({
    enabled: formData.get("enabled") ?? "",
    mode: formData.get("mode") ?? "sandbox",
  });
  await setSetting("paypal", parsed satisfies PayPalSettings, user.id);
  revalidatePath("/dashboard/admin/settings/");
  redirect("/dashboard/admin/settings/?ok=paypal");
}
