import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { sellers, products } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { becomeSellerAction } from "@/lib/actions/seller-onboard";

export default async function SellerHomePage() {
  const user = await requireRole("seller", "admin");

  const sellerRows = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
  const seller = sellerRows[0];

  if (!seller) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Set up your seller profile</h1>
        <p className="text-sm text-zinc-600">Pick a storefront name to get started.</p>
        <form action={becomeSellerAction} className="space-y-3">
          <input
            name="storefrontName"
            required
            minLength={2}
            maxLength={80}
            placeholder="Indie Tools Co."
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
          <button className="btn-brand w-full" type="submit">Create seller profile</button>
        </form>
      </div>
    );
  }

  const myProducts = await db
    .select({ id: products.id, title: products.title, status: products.status })
    .from(products)
    .where(eq(products.sellerId, seller.id))
    .limit(20);

  const counts = {
    live: myProducts.filter((p) => p.status === "live").length,
    review: myProducts.filter((p) => p.status === "review").length,
    rejected: myProducts.filter((p) => p.status === "rejected").length,
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{seller.storefrontName}</h1>
          <p className="mt-1 text-sm text-zinc-600">/s/{seller.storefrontSlug}</p>
        </div>
        <Link href="/dashboard/seller/products/new/" className="btn-brand">+ New product</Link>
      </header>

      <ul className="grid gap-4 md:grid-cols-3">
        <li className="card p-5">
          <p className="text-sm text-zinc-600">Live</p>
          <p className="mt-1 text-2xl font-bold">{counts.live}</p>
        </li>
        <li className="card p-5">
          <p className="text-sm text-zinc-600">In review</p>
          <p className="mt-1 text-2xl font-bold">{counts.review}</p>
        </li>
        <li className="card p-5">
          <p className="text-sm text-zinc-600">Rejected</p>
          <p className="mt-1 text-2xl font-bold">{counts.rejected}</p>
        </li>
      </ul>

      <section>
        <h2 className="text-lg font-semibold">Recent products</h2>
        {myProducts.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
            No products yet. <Link className="text-brand-dark underline" href="/dashboard/seller/products/new/">Submit your first product</Link>.
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {myProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between p-4 text-sm">
                <span className="line-clamp-1 font-medium">{p.title}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">{p.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
