import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { cryptoPayments, orders, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { decideCryptoPayment } from "@/lib/actions/crypto-payments";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCryptoPaymentsPage() {
  await requireRole("admin");

  const rows = await db
    .select({
      cp: cryptoPayments,
      orderId: orders.id,
      buyerEmail: users.email,
      orderTotal: orders.totalCents,
    })
    .from(cryptoPayments)
    .leftJoin(orders, eq(orders.id, cryptoPayments.orderId))
    .leftJoin(users, eq(users.id, orders.buyerId))
    .orderBy(desc(cryptoPayments.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Crypto payment queue</h1>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">No crypto payments yet.</div>
      ) : (
        <ul className="space-y-4">
          {rows.map(({ cp, orderId, buyerEmail, orderTotal }) => (
            <li key={cp.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-zinc-500">Order {orderId?.slice(0, 8)} · buyer {buyerEmail ?? "?"}</p>
                  <p className="mt-1 font-semibold">
                    {cp.currency} · {cp.network} · expected {cp.cryptoAmount ?? "—"} ({formatPrice(Number(cp.fiatAmountCents))})
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-500">to {cp.address}</p>
                  <p className="mt-1 text-xs text-zinc-500">tx: <span className="break-all font-mono">{cp.txHash ?? "(none submitted)"}</span></p>
                  {cp.proofUrl && (
                    <p className="mt-1 text-xs">
                      <a href={cp.proofUrl} target="_blank" rel="noopener noreferrer" className="text-brand-dark underline">View proof screenshot →</a>
                    </p>
                  )}
                  {cp.buyerNote && <p className="mt-2 rounded-lg bg-zinc-50 p-2 text-xs">Buyer: {cp.buyerNote}</p>}
                </div>
                <span
                  className={
                    "rounded-full px-2.5 py-1 text-xs font-semibold " +
                    (cp.status === "verified"
                      ? "bg-emerald-100 text-emerald-900"
                      : cp.status === "rejected" || cp.status === "expired"
                      ? "bg-red-100 text-red-900"
                      : "bg-amber-100 text-amber-900")
                  }
                >
                  {cp.status}
                </span>
              </div>

              {cp.status === "awaiting_review" && (
                <form action={decideCryptoPayment} className="mt-4 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="paymentId" value={cp.id} />
                  <select name="decision" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm">
                    <option value="verified">Verify (mark paid)</option>
                    <option value="underpaid">Underpaid</option>
                    <option value="overpaid">Overpaid</option>
                    <option value="rejected">Reject</option>
                    <option value="expired">Expire</option>
                  </select>
                  <input name="adminNote" placeholder="Admin note (optional)" className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  <button className="btn-brand" type="submit">Decide</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
