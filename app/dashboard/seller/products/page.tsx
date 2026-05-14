import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { sellers, products } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { formatPrice } from "@/lib/utils";

export default async function SellerProductsPage() {
  const user = await requireRole("seller", "admin");
  const sellerRows = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
  const seller = sellerRows[0];
  if (!seller) {
    return (
      <p className="text-sm text-zinc-600">
        No seller profile yet. <Link href="/dashboard/seller/" className="text-brand-dark underline">Create one</Link>.
      </p>
    );
  }

  const rows = await db
    .select()
    .from(products)
    .where(eq(products.sellerId, seller.id))
    .limit(100);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">My products</h1>
        <Link href="/dashboard/seller/products/new/" className="btn-brand">+ New</Link>
      </header>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
          No products yet. <Link className="text-brand-dark underline" href="/dashboard/seller/products/new/">Submit your first</Link>.
        </div>
      ) : (
        <table className="w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <span className="font-medium">{p.title}</span>
                  {p.rejectionReason && (
                    <span className="block text-xs text-red-600">Reason: {p.rejectionReason}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">{p.status}</span>
                </td>
                <td className="px-4 py-3">{formatPrice(Number(p.priceCents))}</td>
                <td className="px-4 py-3 text-zinc-500">{p.updatedAt.toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
