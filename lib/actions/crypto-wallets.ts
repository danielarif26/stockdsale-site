"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { cryptoWallets } from "@/db/schema";
import { requireRole } from "@/lib/session";

const schema = z.object({
  label: z.string().trim().min(2).max(80),
  currency: z.string().trim().min(2).max(20),
  network: z.string().trim().min(2).max(40),
  address: z.string().trim().min(8).max(200),
  qrUrl: z.string().trim().url().optional().or(z.literal("")),
  minAmountCents: z.coerce.number().int().min(0),
  expiryMinutes: z.coerce.number().int().min(5).max(1440),
  networkFeeNote: z.string().trim().max(280).optional().or(z.literal("")),
  confirmationInstructions: z.string().trim().max(2000).optional().or(z.literal("")),
  isActive: z.string().optional().transform((v) => v === "on" || v === "true"),
});

export async function createCryptoWallet(formData: FormData): Promise<void> {
  await requireRole("admin");
  const data = schema.parse(Object.fromEntries(formData));
  await db.insert(cryptoWallets).values({
    label: data.label,
    currency: data.currency.toUpperCase(),
    network: data.network.toUpperCase(),
    address: data.address,
    qrUrl: data.qrUrl || null,
    minAmountCents: BigInt(data.minAmountCents),
    expiryMinutes: data.expiryMinutes,
    networkFeeNote: data.networkFeeNote || null,
    confirmationInstructions: data.confirmationInstructions || null,
    isActive: data.isActive,
  });
  revalidatePath("/dashboard/admin/crypto-wallets/");
  redirect("/dashboard/admin/crypto-wallets/?ok=created");
}

export async function toggleCryptoWallet(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id"));
  const next = formData.get("active") === "true";
  await db.update(cryptoWallets).set({ isActive: next }).where(eq(cryptoWallets.id, id));
  revalidatePath("/dashboard/admin/crypto-wallets/");
  redirect("/dashboard/admin/crypto-wallets/");
}

export async function deleteCryptoWallet(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id"));
  await db.delete(cryptoWallets).where(eq(cryptoWallets.id, id));
  revalidatePath("/dashboard/admin/crypto-wallets/");
  redirect("/dashboard/admin/crypto-wallets/");
}
