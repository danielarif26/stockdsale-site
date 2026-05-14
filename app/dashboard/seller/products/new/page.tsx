import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { categories } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { SubmitProductForm } from "@/components/submit-product-form";

export default async function NewProductPage() {
  await requireRole("seller", "admin");
  const cats = await db
    .select({ id: categories.id, name: categories.name, parentId: categories.parentId })
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.position), asc(categories.name));

  return (
    <div className="max-w-3xl space-y-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Submit a product</h1>
        <p className="mt-1 text-sm text-zinc-600">Goes to admin review. Approved products land on /browse and your storefront.</p>
      </header>
      <SubmitProductForm categories={cats} />
    </div>
  );
}
