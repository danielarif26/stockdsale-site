import Link from "next/link";
import { requireUser } from "@/lib/session";
import { db } from "@/db/client";
import { orders } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { ShoppingBag, Heart, Coins } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default async function DashboardHomePage() {
  const user = await requireUser();
  const role = (user as { role?: string }).role ?? "buyer";

  let myOrders: { id: string; totalCents: bigint; status: string; createdAt: Date }[] = [];
  try {
    myOrders = await db
      .select({ id: orders.id, totalCents: orders.totalCents, status: orders.status, createdAt: orders.createdAt })
      .from(orders)
      .where(eq(orders.buyerId, user.id))
      .orderBy(desc(orders.createdAt))
      .limit(5);
  } catch {
    // DB not configured — fall through with empty list
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Hi, {user.name}.</h1>
        <p className="mt-1 text-sm text-zinc-600">Role: <span className="font-semibold">{role}</span></p>
      </header>

      <ul className="grid gap-4 md:grid-cols-3">
        <li className="card p-5">
          <ShoppingBag className="h-5 w-5 text-brand" />
          <p className="mt-2 text-2xl font-bold">{myOrders.length}</p>
          <p className="text-sm text-zinc-600">Recent orders</p>
        </li>
        <li className="card p-5">
          <Heart className="h-5 w-5 text-brand" />
          <p className="mt-2 text-2xl font-bold">0</p>
          <p className="text-sm text-zinc-600">Wishlist items</p>
        </li>
        <li className="card p-5">
          <Coins className="h-5 w-5 text-brand" />
          <p className="mt-2 text-2xl font-bold">0</p>
          <p className="text-sm text-zinc-600">Loyalty points</p>
        </li>
      </ul>

      <section>
        <h2 className="text-lg font-semibold">Recent orders</h2>
        {myOrders.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-zinc-600">
            No orders yet. <Link href="/browse/" className="text-brand-dark underline">Browse the marketplace</Link>.
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {myOrders.map((o) => (
              <li key={o.id} className="flex items-center justify-between p-4 text-sm">
                <span className="font-mono text-xs text-zinc-500">{o.id.slice(0, 8)}</span>
                <span>{formatPrice(Number(o.totalCents))}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">{o.status}</span>
                <span className="text-zinc-500">{o.createdAt.toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {role === "buyer" && (
        <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
          <h3 className="text-lg font-semibold">Want to sell on Stockd?</h3>
          <p className="mt-1 text-sm text-zinc-600">Apply to become a seller — 10% commission, free analytics, fast payouts.</p>
          <Link href="/sell/" className="btn-brand mt-4 inline-flex">Apply to sell</Link>
        </section>
      )}
    </div>
  );
}
