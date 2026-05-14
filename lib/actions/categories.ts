"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { categories } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { slugify } from "@/lib/slug";

const upsertSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  parentId: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(80).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  emoji: z.string().trim().max(8).optional().or(z.literal("")),
  metaTitle: z.string().trim().max(160).optional().or(z.literal("")),
  metaDesc: z.string().trim().max(320).optional().or(z.literal("")),
  isActive: z.string().optional().transform((v) => v === "on" || v === "true"),
});

export async function upsertCategory(formData: FormData): Promise<void> {
  await requireRole("admin");
  const data = upsertSchema.parse(Object.fromEntries(formData));
  const slug = (data.slug || slugify(data.name)).toLowerCase();
  const values = {
    parentId: data.parentId || null,
    name: data.name,
    slug,
    description: data.description || null,
    emoji: data.emoji || null,
    metaTitle: data.metaTitle || null,
    metaDesc: data.metaDesc || null,
    isActive: data.isActive,
  };
  if (data.id) {
    await db.update(categories).set(values).where(eq(categories.id, data.id));
  } else {
    await db.insert(categories).values(values);
  }
  revalidatePath("/dashboard/admin/categories/");
  revalidatePath("/browse/");
  redirect("/dashboard/admin/categories/");
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id"));
  await db.delete(categories).where(eq(categories.id, id));
  revalidatePath("/dashboard/admin/categories/");
  redirect("/dashboard/admin/categories/");
}
