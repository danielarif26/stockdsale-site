import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { products, sellers, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { approveProductAction, rejectProductAction } from "@/lib/actions/products";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductQueue() {
  await requireRole("admin");

  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      subtitle: products.subtitle,
      slug: products.slug,
      priceCents: products.priceCents,
      submittedAt: products.submittedAt,
      sellerName: sellers.storefrontName,
      sellerEmail: users.email,
    })
    .from(products)
    .leftJoin(sellers, eq(sellers.id, products.sellerId))
    .leftJoin(users, eq(users.id, sellers.userId))
    .where(eq(products.status, "review"))
    .orderBy(desc(products.submittedAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Product moderation queue</h1>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
          Queue is empty. Nice.
        </div>
      ) : (
        <ul className="space-y-4">
          {rows.map((p) => (
            <li key={p.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500">
                    From <strong>{p.sellerName ?? "(unknown seller)"}</strong> &lt;{p.sellerEmail ?? ""}&gt;
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{p.title}</h2>
                  {p.subtitle && <p className="text-sm text-zinc-600">{p.subtitle}</p>}
                </div>
                <span className="text-sm font-semibold">{formatPrice(Number(p.priceCents))}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <form action={approveProductAction}>
                  <input type="hidden" name="productId" value={p.id} />
                  <button className="btn-brand" type="submit">Approve</button>
                </form>
                <form action={rejectProductAction} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="productId" value={p.id} />
                  <input
                    name="reason"
                    placeholder="Reason (shown to seller)"
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
                  />
                  <button className="btn-outline" type="submit">Reject</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
