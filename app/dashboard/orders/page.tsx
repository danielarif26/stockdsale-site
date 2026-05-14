import Link from "next/link";
import { requireUser } from "@/lib/session";
import { db } from "@/db/client";
import { orders } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { formatPrice } from "@/lib/utils";

export default async function MyOrdersPage() {
  const user = await requireUser();
  let rows: { id: string; totalCents: bigint; status: string; createdAt: Date }[] = [];
  try {
    rows = await db
      .select({ id: orders.id, totalCents: orders.totalCents, status: orders.status, createdAt: orders.createdAt })
      .from(orders)
      .where(eq(orders.buyerId, user.id))
      .orderBy(desc(orders.createdAt));
  } catch {}

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
          No orders yet. <Link href="/browse/" className="text-brand-dark underline">Browse the marketplace</Link>.
        </div>
      ) : (
        <table className="w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 8)}</td>
                <td className="px-4 py-3">{formatPrice(Number(o.totalCents))}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">{o.status}</span>
                </td>
                <td className="px-4 py-3 text-zinc-500">{o.createdAt.toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
