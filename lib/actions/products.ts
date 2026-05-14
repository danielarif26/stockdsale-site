"use server";

/**
 * Seller product submission and admin moderation actions.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { auditLog, products, sellers, categories } from "@/db/schema";
import { requireRole, requireUser } from "@/lib/session";
import { slugify, shortId } from "@/lib/slug";

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string };

const submitSchema = z.object({
  title: z.string().trim().min(4).max(200),
  subtitle: z.string().trim().max(280).optional().nullable(),
  description: z.string().trim().min(40).max(20000),
  priceCents: z.coerce.number().int().min(99).max(1_000_000_00),
  compareAtCents: z.coerce.number().int().optional().nullable(),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  subcategoryId: z.string().uuid().optional().or(z.literal("")),
  type: z.enum([
    "digital_download",
    "license_key",
    "course",
    "service",
    "bundle",
    "subscription_deal",
    "game_key",
    "game_topup",
  ]),
  deliveryMode: z.enum(["file", "license_pool", "external_url", "manual", "service", "account"]).default("manual"),
  deliveryUrl: z.string().trim().url().optional().or(z.literal("")),
  deliveryTimeMinutes: z.coerce.number().int().min(0).max(60 * 24 * 14),
  deliveryInstructions: z.string().trim().max(5000).optional().or(z.literal("")),
  warrantyDays: z.coerce.number().int().min(0).max(3650),
  warrantyTerms: z.string().trim().max(5000).optional().or(z.literal("")),
  refundPolicyMd: z.string().trim().max(5000).optional().or(z.literal("")),
  language: z.string().trim().max(10).optional().or(z.literal("")),
  region: z.string().trim().max(40).optional().or(z.literal("")),
  brandName: z.string().trim().max(80).optional().or(z.literal("")),
  coverUrl: z.string().trim().url().optional().or(z.literal("")),
  galleryUrls: z.string().trim().max(2000).optional().or(z.literal("")),
  tags: z.string().trim().max(400).optional().or(z.literal("")),
  metaTitle: z.string().trim().max(160).optional().or(z.literal("")),
  metaDesc: z.string().trim().max(320).optional().or(z.literal("")),
  sourceType: z.enum(["self_created", "authorized_reseller", "vendor_approved", "original_license", "other"]),
  sourceAttestation: z.string().trim().max(2000).optional().or(z.literal("")),
  legalConfirm: z.string().refine((v) => v === "on" || v === "true", { message: "You must confirm" }),
});

export async function submitProduct(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const role = (user as { role?: string }).role ?? "buyer";
  if (role !== "seller" && role !== "admin") {
    return { ok: false, error: "You need a seller account to submit products. Apply at /sell." };
  }

  const parsed = submitSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.map((i) => i.message).join("; ") };
  }
  const data = parsed.data;

  const sellerRow = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
  if (sellerRow.length === 0) {
    return { ok: false, error: "Seller profile missing. Please complete seller onboarding first." };
  }
  const seller = sellerRow[0]!;

  const tags = (data.tags ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  const gallery = (data.galleryUrls ?? "").split(/[\n,]/).map((u) => u.trim()).filter(Boolean);
  const baseSlug = slugify(data.title) || `product-${shortId()}`;
  const slug = `${baseSlug}-${shortId(4)}`;

  try {
    const inserted = await db
      .insert(products)
      .values({
        sellerId: seller.id,
        categoryId: data.categoryId || null,
        subcategoryId: data.subcategoryId || null,
        type: data.type,
        status: "review",
        slug,
        title: data.title,
        subtitle: data.subtitle ?? null,
        descriptionMd: data.description,
        coverUrl: data.coverUrl || null,
        galleryUrls: gallery,
        priceCents: BigInt(data.priceCents),
        compareAtCents: data.compareAtCents ? BigInt(data.compareAtCents) : null,
        deliveryMode: data.deliveryMode,
        deliveryUrl: data.deliveryUrl || null,
        deliveryTimeMinutes: data.deliveryTimeMinutes,
        deliveryInstructions: data.deliveryInstructions || null,
        warrantyDays: data.warrantyDays,
        warrantyTerms: data.warrantyTerms || null,
        refundPolicyMd: data.refundPolicyMd || null,
        language: data.language || "en",
        region: data.region || "global",
        brandName: data.brandName || null,
        sourceType: data.sourceType,
        sourceAttestation: data.sourceAttestation || null,
        metaTitle: data.metaTitle || null,
        metaDesc: data.metaDesc || null,
        tags,
        submittedAt: new Date(),
      })
      .returning({ id: products.id });

    await db.insert(auditLog).values({
      actorId: user.id,
      action: "product.submitted",
      targetType: "product",
      targetId: inserted[0]!.id,
      payload: { title: data.title } as object,
    });

    revalidatePath("/dashboard/seller/products");
    revalidatePath("/dashboard/admin/products");
    return { ok: true, id: inserted[0]!.id, message: "Submitted for review." };
  } catch (err) {
    console.error("[submitProduct]", err);
    return { ok: false, error: "Couldn't save product. Try again." };
  }
}

const decisionSchema = z.object({
  productId: z.string().uuid(),
  reason: z.string().trim().max(500).optional().nullable(),
});

export async function approveProduct(formData: FormData): Promise<ActionResult> {
  const user = await requireRole("admin");
  const parsed = decisionSchema.safeParse({ productId: formData.get("productId"), reason: formData.get("reason") });
  if (!parsed.success) return { ok: false, error: "Invalid product id." };
  try {
    const now = new Date();
    await db
      .update(products)
      .set({ status: "live", approvedAt: now, approvedBy: user.id, publishedAt: now, rejectionReason: null })
      .where(eq(products.id, parsed.data.productId));
    await db.insert(auditLog).values({
      actorId: user.id,
      action: "product.approved",
      targetType: "product",
      targetId: parsed.data.productId,
    });
    revalidatePath("/browse");
    revalidatePath("/dashboard/admin/products");
    revalidatePath("/dashboard/seller/products");
    return { ok: true, message: "Approved and published." };
  } catch (err) {
    console.error("[approveProduct]", err);
    return { ok: false, error: "Couldn't approve. Try again." };
  }
}

export async function rejectProduct(formData: FormData): Promise<ActionResult> {
  const user = await requireRole("admin");
  const parsed = decisionSchema.safeParse({ productId: formData.get("productId"), reason: formData.get("reason") });
  if (!parsed.success) return { ok: false, error: "Invalid product id." };
  try {
    await db
      .update(products)
      .set({ status: "rejected", rejectionReason: parsed.data.reason ?? "Did not meet listing guidelines." })
      .where(eq(products.id, parsed.data.productId));
    await db.insert(auditLog).values({
      actorId: user.id,
      action: "product.rejected",
      targetType: "product",
      targetId: parsed.data.productId,
      payload: { reason: parsed.data.reason ?? null } as object,
    });
    revalidatePath("/dashboard/admin/products");
    revalidatePath("/dashboard/seller/products");
    return { ok: true, message: "Rejected. Seller has been notified." };
  } catch (err) {
    console.error("[rejectProduct]", err);
    return { ok: false, error: "Couldn't reject. Try again." };
  }
}

// ---- void-returning wrappers for direct <form action={...}> usage ----
export async function approveProductAction(formData: FormData): Promise<void> {
  await approveProduct(formData);
  redirect("/dashboard/admin/products/");
}
export async function rejectProductAction(formData: FormData): Promise<void> {
  await rejectProduct(formData);
  redirect("/dashboard/admin/products/");
}
