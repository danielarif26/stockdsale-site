import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { categories } from "@/db/schema";
import { asc } from "drizzle-orm";
import { upsertCategory, deleteCategory } from "@/lib/actions/categories";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireRole("admin");
  const rows = await db.select().from(categories).orderBy(asc(categories.position), asc(categories.name));
  const parents = rows.filter((r) => !r.parentId);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
        <p className="mt-1 text-sm text-zinc-600">Top-level + subcategories. Slug auto-generated if blank.</p>
      </header>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Add / edit category</h2>
        <form action={upsertCategory} className="mt-4 grid gap-4 md:grid-cols-2">
          <input type="hidden" name="id" value="" />
          <label className="block">
            <span className="text-sm font-medium">Name</span>
            <input name="name" required className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Slug (optional)</span>
            <input name="slug" placeholder="auto from name" className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Parent (for subcategory)</span>
            <select name="parentId" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm">
              <option value="">— top level —</option>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Emoji</span>
            <input name="emoji" maxLength={4} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block md:col-span-2">
            <span className="text-sm font-medium">Description</span>
            <textarea name="description" rows={2} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Meta title</span>
            <input name="metaTitle" className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Meta description</span>
            <input name="metaDesc" className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4" /> Active
          </label>
          <button className="btn-brand md:col-span-2" type="submit">Save category</button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-semibold">All categories ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600">None yet. The marketplace falls back to seed data until you add the first.</p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {rows.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-medium">
                    {c.emoji ? <span className="mr-1">{c.emoji}</span> : null}
                    {c.name}
                    {c.parentId && <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">sub</span>}
                  </p>
                  <p className="text-xs text-zinc-500">/c/{c.slug}/{!c.isActive && " — inactive"}</p>
                </div>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="text-xs text-red-600 hover:underline" type="submit">Delete</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
