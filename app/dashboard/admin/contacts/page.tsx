import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { desc } from "drizzle-orm";

export default async function AdminContactsPage() {
  await requireRole("admin");

  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Contact messages</h1>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
          No messages yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className="card p-5">
              <p className="text-sm">
                <strong>{m.name ?? "(no name)"}</strong> &lt;{m.email}&gt;
              </p>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-xs text-zinc-800">{m.message}</pre>
              <p className="mt-2 text-xs text-zinc-500">{m.createdAt.toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
