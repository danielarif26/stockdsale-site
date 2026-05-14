import { notFound } from "next/navigation";
import { eq, asc } from "drizzle-orm";
import { db } from "@/db/client";
import { disputes, disputeMessages, users } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { postDisputeMessage, resolveDispute } from "@/lib/actions/disputes";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export default async function DisputeThreadPage({ params }: Props) {
  const user = await requireUser();
  const role = (user as { role?: string }).role ?? "buyer";
  const isAdmin = role === "admin";

  const d = (await db.select().from(disputes).where(eq(disputes.id, params.id)).limit(1))[0];
  if (!d) notFound();

  // Buyers/sellers can only see their own dispute; admin sees all.
  const allowed = isAdmin || d.openedBy === user.id || d.againstUserId === user.id;
  if (!allowed) notFound();

  const msgs = await db
    .select({
      m: disputeMessages,
      senderEmail: users.email,
    })
    .from(disputeMessages)
    .leftJoin(users, eq(users.id, disputeMessages.senderId))
    .where(eq(disputeMessages.disputeId, d.id))
    .orderBy(asc(disputeMessages.createdAt));

  return (
    <section className="container-x py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Dispute</h1>
      <p className="mt-1 text-sm text-zinc-500">Order {d.orderId.slice(0, 8)} · {d.reason} · status: {d.status}</p>

      <article className="card mt-6 p-6">
        <h2 className="text-sm font-semibold">Original complaint</h2>
        <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-xs">{d.description}</pre>
      </article>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Messages</h2>
        <ul className="mt-3 space-y-3">
          {msgs.map(({ m, senderEmail }) => (
            <li key={m.id} className={`rounded-2xl p-3 text-sm ${m.senderId === user.id ? "ml-auto max-w-[80%] bg-brand text-white" : "max-w-[80%] bg-zinc-100"}`}>
              <p className="text-xs opacity-70">{senderEmail} · {m.createdAt.toLocaleString()}</p>
              <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
            </li>
          ))}
        </ul>

        <form action={postDisputeMessage} className="mt-4 flex flex-col gap-2">
          <input type="hidden" name="disputeId" value={d.id} />
          <textarea name="body" required rows={3} placeholder="Type a message…" className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          <button className="btn-brand self-end" type="submit">Send</button>
        </form>
      </section>

      {isAdmin && (
        <section className="mt-10 card p-6">
          <h2 className="text-lg font-semibold">Admin resolution</h2>
          <form action={resolveDispute} className="mt-4 grid gap-3 md:grid-cols-2">
            <input type="hidden" name="disputeId" value={d.id} />
            <select name="resolution" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm">
              <option value="resolved_buyer">Resolved in favor of buyer</option>
              <option value="resolved_seller">Resolved in favor of seller</option>
              <option value="closed">Close (no decision)</option>
            </select>
            <input name="refundCents" type="number" min={0} placeholder="Refund (cents, optional)" className="rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
            <input name="note" placeholder="Resolution note" className="md:col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
            <button className="btn-brand md:col-span-2" type="submit">Resolve</button>
          </form>
        </section>
      )}
    </section>
  );
}
