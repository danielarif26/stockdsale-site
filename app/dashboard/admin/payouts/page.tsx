import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { payoutRequests, sellers, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { decidePayout } from "@/lib/actions/payouts";
import { adminReleaseFundsNow } from "@/lib/actions/admin-release";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  await requireRole("admin");
  const rows = await db
    .select({
      r: payoutRequests,
      sellerName: sellers.storefrontName,
      sellerEmail: users.email,
    })
    .from(payoutRequests)
    .leftJoin(sellers, eq(sellers.id, payoutRequests.sellerId))
    .leftJoin(users, eq(users.id, sellers.userId))
    .orderBy(desc(payoutRequests.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Payout requests</h1>
        <form action={adminReleaseFundsNow}>
          <button type="submit" className="btn-outline">Run release-funds now</button>
        </form>
      </header>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">No payout requests yet.</div>
      ) : (
        <ul className="space-y-4">
          {rows.map(({ r, sellerName, sellerEmail }) => (
            <li key={r.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-zinc-500">{sellerName ?? "(unknown seller)"} · {sellerEmail}</p>
                  <p className="mt-1 text-lg font-semibold">{formatPrice(Number(r.amountCents))}</p>
                  <p className="mt-1 text-sm text-zinc-700">via <strong>{r.method}</strong> → <span className="break-all font-mono text-xs">{r.destination}</span></p>
                  {r.adminNote && <p className="mt-2 rounded-lg bg-zinc-50 p-2 text-xs">{r.adminNote}</p>}
                  {r.txid && <p className="mt-1 text-xs text-zinc-500">txid: <span className="break-all font-mono">{r.txid}</span></p>}
                </div>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold">{r.status}</span>
              </div>

              {r.status !== "paid" && r.status !== "cancelled" && (
                <form action={decidePayout} className="mt-4 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="requestId" value={r.id} />
                  <select name="decision" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm">
                    <option value="approve">Approve</option>
                    <option value="mark_paid">Mark paid</option>
                    <option value="reject">Reject</option>
                  </select>
                  <input name="txid" placeholder="txid (when marking paid)" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  <input name="adminNote" placeholder="Note" className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  <button className="btn-brand" type="submit">Submit</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
