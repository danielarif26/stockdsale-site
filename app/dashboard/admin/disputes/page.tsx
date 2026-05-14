import Link from "next/link";
import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { disputes, orders, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminDisputesPage() {
  await requireRole("admin");
  const rows = await db
    .select({
      d: disputes,
      orderTotal: orders.totalCents,
      buyerEmail: users.email,
    })
    .from(disputes)
    .leftJoin(orders, eq(orders.id, disputes.orderId))
    .leftJoin(users, eq(users.id, disputes.openedBy))
    .orderBy(desc(disputes.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Disputes</h1>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">No disputes.</div>
      ) : (
        <ul className="space-y-3">
          {rows.map(({ d, buyerEmail }) => (
            <li key={d.id} className="card flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-xs text-zinc-500">Order {d.orderId.slice(0, 8)} · {buyerEmail}</p>
                <p className="mt-1 text-sm font-semibold">{d.reason}</p>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-700">{d.description}</p>
              </div>
              <Link href={`/dashboard/disputes/${d.id}/`} className="btn-outline">Open</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
