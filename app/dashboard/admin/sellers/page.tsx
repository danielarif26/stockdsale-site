import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { sellers, users, kycDocuments } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { decideVerification } from "@/lib/actions/verification";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  await requireRole("admin");
  const rowsRaw = await db
    .select({ s: sellers, userEmail: users.email, userName: users.name })
    .from(sellers)
    .leftJoin(users, eq(users.id, sellers.userId))
    .orderBy(desc(sellers.createdAt))
    .limit(100);

  // Resolve docs per seller upfront so we don't await inside JSX.
  const rows = await Promise.all(
    rowsRaw.map(async (r) => ({
      ...r,
      docs: await db.select().from(kycDocuments).where(eq(kycDocuments.sellerId, r.s.id)).limit(20),
    }))
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Sellers & verification</h1>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">No sellers yet.</div>
      ) : (
        <ul className="space-y-4">
          {rows.map(({ s, userEmail, userName, docs }) => {
            return (
              <li key={s.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-500">{userName ?? userEmail}</p>
                    <p className="mt-1 font-semibold">{s.storefrontName} <span className="ml-2 text-xs text-zinc-500">/s/{s.storefrontSlug}</span></p>
                    <p className="mt-1 text-xs text-zinc-600">Tier {s.tier} · trust {Number(s.trustScore).toFixed(1)}</p>
                  </div>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold">{s.kycStatus}</span>
                </div>

                <dl className="mt-4 grid gap-1 text-sm md:grid-cols-2">
                  {s.legalName && <Row k="Legal name" v={s.legalName} />}
                  {s.kycCountry && <Row k="Country" v={s.kycCountry} />}
                  {s.kycEmail && <Row k="KYC email" v={s.kycEmail} />}
                  {s.kycPayoutMethod && <Row k="Payout method" v={`${s.kycPayoutMethod} → ${s.kycPayoutAddress ?? ""}`} />}
                  {s.kycSocialUrl && <Row k="Social" v={s.kycSocialUrl} />}
                  {s.kycProofSource && <Row k="Source proof" v={s.kycProofSource} />}
                </dl>

                {docs.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Docs</p>
                    <ul className="mt-1 space-y-1 text-xs">
                      {docs.map((d) => (<li key={d.id} className="break-all rounded bg-zinc-50 p-2 font-mono">{d.url}</li>))}
                    </ul>
                  </div>
                )}

                <form action={decideVerification} className="mt-4 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="sellerId" value={s.id} />
                  <select name="decision" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm">
                    <option value="approve">Approve (verified)</option>
                    <option value="trust">Mark trusted</option>
                    <option value="needs_info">Needs info</option>
                    <option value="reject">Reject</option>
                    <option value="suspend">Suspend</option>
                  </select>
                  <input name="note" placeholder="Note to seller" className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  <button className="btn-brand" type="submit">Submit</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-zinc-500">{k}:</dt>
      <dd className="break-all text-zinc-900">{v}</dd>
    </div>
  );
}
