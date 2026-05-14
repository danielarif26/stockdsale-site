import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { sellerApplications } from "@/db/schema";
import { desc } from "drizzle-orm";

export default async function AdminApplicationsPage() {
  await requireRole("admin");

  const rows = await db
    .select()
    .from(sellerApplications)
    .orderBy(desc(sellerApplications.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Seller applications</h1>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
          No applications yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => (
            <li key={a.id} className="card p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm">
                  <strong>{a.name ?? "(no name)"}</strong> &lt;{a.email}&gt;
                </p>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium">{a.status}</span>
              </div>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-xs text-zinc-800">{a.pitch}</pre>
              <p className="mt-2 text-xs text-zinc-500">{a.createdAt.toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
