"use server";

/**
 * Promote the current user to seller and create a default seller profile.
 * Used after their seller-application is approved (admin manually for now).
 */
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db/client";
import { sellers, users, auditLog } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { slugify, shortId } from "@/lib/slug";

const schema = z.object({
  storefrontName: z.string().trim().min(2).max(80),
});

export async function becomeSeller(formData: FormData) {
  const user = await requireUser();
  const parsed = schema.safeParse({ storefrontName: formData.get("storefrontName") });
  if (!parsed.success) return { ok: false as const, error: "Pick a storefront name (2-80 chars)." };

  const existing = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
  if (existing.length > 0) return { ok: true as const, message: "You're already a seller." };

  const slug = `${slugify(parsed.data.storefrontName)}-${shortId(4)}`;

  try {
    await db.insert(sellers).values({
      userId: user.id,
      storefrontName: parsed.data.storefrontName,
      storefrontSlug: slug,
      tier: 0,
    });
    await db.update(users).set({ role: "seller" }).where(eq(users.id, user.id));
    await db.insert(auditLog).values({
      actorId: user.id,
      action: "user.role.seller",
      targetType: "user",
      targetId: user.id,
    });
    return { ok: true as const, message: "Seller profile created." };
  } catch (err) {
    console.error("[becomeSeller]", err);
    return { ok: false as const, error: "Couldn't create seller profile." };
  }
}

// void-returning wrapper for direct <form action> usage
export async function becomeSellerAction(formData: FormData): Promise<void> {
  const result = await becomeSeller(formData);
  if (result.ok) {
    revalidatePath("/dashboard/seller/");
    redirect("/dashboard/seller/");
  }
  // Errors are surfaced by the page on next render; for now redirect back.
  redirect("/dashboard/seller/");
}
