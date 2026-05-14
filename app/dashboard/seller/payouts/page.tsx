import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { sellers, sellerBalances, sellerLedger, payoutRequests } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getPayoutSettings } from "@/lib/settings";
import { requestPayout } from "@/lib/actions/payouts";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SellerPayoutsPage({ searchParams }: { searchParams: { ok?: string; err?: string } }) {
  const user = await requireRole("seller", "admin");
  const seller = (await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1))[0];
  if (!seller) {
    return <p className="text-sm text-zinc-600">Set up your seller profile first at /dashboard/seller/.</p>;
  }
  const [balance, ledger, requests, payout] = await Promise.all([
    db.select().from(sellerBalances).where(eq(sellerBalances.sellerId, seller.id)).limit(1),
    db.select().from(sellerLedger).where(eq(sellerLedger.sellerId, seller.id)).orderBy(desc(sellerLedger.createdAt)).limit(20),
    db.select().from(payoutRequests).where(eq(payoutRequests.sellerId, seller.id)).orderBy(desc(payoutRequests.createdAt)).limit(20),
    getPayoutSettings(),
  ]);
  const b = balance[0];
  const available = Number(b?.availableCents ?? 0n);
  const pending = Number(b?.pendingCents ?? 0n);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Wallet & payouts</h1>
      </header>

      {searchParams.ok === "submitted" && <Banner kind="ok">Payout request submitted.</Banner>}
      {searchParams.err === "insufficient" && <Banner kind="err">Insufficient available balance.</Banner>}
      {searchParams.err === "below_min" && <Banner kind="err">Below minimum payout ({formatPrice(payout.minPayoutCents)}).</Banner>}
      {searchParams.err === "method_disabled" && <Banner kind="err">That payout method is currently disabled.</Banner>}

      <ul className="grid gap-4 md:grid-cols-3">
        <Stat label="Available" value={formatPrice(available)} />
        <Stat label="Pending (in hold)" value={formatPrice(pending)} />
        <Stat label="Lifetime earned" value={formatPrice(Number(b?.lifetimeEarnedCents ?? 0n))} />
      </ul>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Request a payout</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Min payout: {formatPrice(payout.minPayoutCents)}. Hold period: {payout.holdDays} day{payout.holdDays === 1 ? "" : "s"}.
        </p>
        <form action={requestPayout} className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium">Amount (cents)</span>
            <input name="amountCents" type="number" required min={payout.minPayoutCents} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Method</span>
            <select name="method" required className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm">
              {payout.enabledMethods.map((m) => (<option key={m} value={m}>{m}</option>))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Destination</span>
            <input name="destination" required placeholder="PayPal email or wallet address" className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <button type="submit" className="btn-brand md:col-span-3">Request payout</button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Payout history</h2>
        {requests.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600">No payout requests yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {requests.map((r) => (
              <li key={r.id} className="flex items-center justify-between p-4 text-sm">
                <span>{formatPrice(Number(r.amountCents))} via {r.method}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs">{r.status}</span>
                <span className="text-xs text-zinc-500">{r.createdAt.toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Recent ledger</h2>
        {ledger.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600">No ledger entries yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {ledger.map((e) => (
              <li key={e.id} className="flex items-center justify-between p-4 text-sm">
                <span className="font-mono text-xs">{e.type}</span>
                <span className={Number(e.amountCents) >= 0 ? "text-emerald-700" : "text-red-700"}>
                  {Number(e.amountCents) >= 0 ? "+" : ""}{formatPrice(Number(e.amountCents))}
                </span>
                <span className="text-xs text-zinc-500">{e.createdAt.toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <li className="card p-5">
      <p className="text-sm text-zinc-600">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </li>
  );
}

function Banner({ kind, children }: { kind: "ok" | "err"; children: React.ReactNode }) {
  const cls = kind === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900";
  return <div className={`rounded-xl border ${cls} px-4 py-2 text-sm`}>{children}</div>;
}
