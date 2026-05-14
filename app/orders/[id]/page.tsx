import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, desc } from "drizzle-orm";
import { CheckCircle2, Clock, AlertTriangle, Download, ShieldAlert } from "lucide-react";
import { db } from "@/db/client";
import { orders, orderItems, products, deliveries, payments, cryptoPayments, disputes } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { openDispute } from "@/lib/actions/disputes";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { id: string }; searchParams: { paid?: string; canceled?: string; err?: string; submitted?: string; dispute?: string } };

export default async function OrderPage({ params, searchParams }: Props) {
  const user = await requireUser();

  const orderRow = (
    await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, params.id), eq(orders.buyerId, user.id)))
      .limit(1)
  )[0];
  if (!orderRow) notFound();

  const items = await db
    .select({
      itemId: orderItems.id,
      title: products.title,
      slug: products.slug,
      unitPriceCents: orderItems.unitPriceCents,
    })
    .from(orderItems)
    .leftJoin(products, eq(products.id, orderItems.productId))
    .where(eq(orderItems.orderId, orderRow.id));

  const dels = items.length > 0 ? await db.select().from(deliveries).where(eq(deliveries.orderItemId, items[0]!.itemId)) : [];
  const pay = (await db.select().from(payments).where(eq(payments.orderId, orderRow.id)).limit(1))[0];
  const cp = (await db.select().from(cryptoPayments).where(eq(cryptoPayments.orderId, orderRow.id)).orderBy(desc(cryptoPayments.createdAt)).limit(1))[0];
  const dis = (await db.select().from(disputes).where(eq(disputes.orderId, orderRow.id)).limit(1))[0];

  const paid = orderRow.status === "paid" || orderRow.status === "delivered" || orderRow.status === "released";

  return (
    <section className="container-x py-12">
      <Link href="/dashboard/orders/" className="text-sm text-zinc-500 hover:text-zinc-900">← All orders</Link>

      <header className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Order #{orderRow.id.slice(0, 8)}</h1>
          <p className="mt-1 text-sm text-zinc-500">{orderRow.createdAt.toLocaleString()}</p>
        </div>
        <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (paid ? "bg-emerald-100 text-emerald-900" : orderRow.status === "cancelled" ? "bg-zinc-200 text-zinc-700" : "bg-amber-100 text-amber-900")}>
          {orderRow.status}
        </span>
      </header>

      {searchParams.submitted && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mr-1 inline h-4 w-4" /> Payment submitted. Admin will verify shortly.
        </div>
      )}
      {cp && cp.status === "awaiting_payment" && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <Clock className="mr-1 inline h-4 w-4" /> Awaiting your crypto payment.
          <Link href={`/orders/${orderRow.id}/pay/crypto/?cp=${cp.id}`} className="ml-2 font-semibold underline">Continue payment →</Link>
        </div>
      )}
      {paid && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mr-1 inline h-4 w-4" /> Payment received. Your downloads are below.
        </div>
      )}

      <section className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="text-lg font-semibold">Items</h2>
          <ul className="mt-3 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {items.map((it) => {
              const matching = dels.find((d) => d.orderItemId === it.itemId);
              const payload = matching?.payload as { url?: string | null } | null;
              return (
                <li key={it.itemId} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{it.title ?? "(deleted product)"}</p>
                    {it.slug && <Link href={`/p/${it.slug}/`} className="text-xs text-zinc-500 hover:text-zinc-900">/p/{it.slug}/</Link>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{formatPrice(Number(it.unitPriceCents))}</span>
                    {paid && payload?.url && (
                      <a className="btn-brand" href={payload.url} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" /> Open
                      </a>
                    )}
                    {paid && !payload?.url && <span className="text-xs text-zinc-500">Manual delivery — seller will email you.</span>}
                  </div>
                </li>
              );
            })}
          </ul>

          {paid && !dis && (
            <details className="mt-6 rounded-2xl border border-zinc-200 bg-white p-4">
              <summary className="cursor-pointer text-sm font-semibold flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-700" /> Open a dispute
              </summary>
              <form action={openDispute} className="mt-3 space-y-3">
                <input type="hidden" name="orderId" value={orderRow.id} />
                <select name="reason" required className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-sm">
                  <option value="not_received">Not received</option>
                  <option value="not_as_described">Not as described</option>
                  <option value="license_invalid">License invalid</option>
                  <option value="duplicate">Duplicate charge</option>
                  <option value="fraud">Fraud</option>
                  <option value="other">Other</option>
                </select>
                <textarea name="description" required minLength={20} rows={3} placeholder="Describe the issue (min 20 chars)" className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
                <button className="btn-outline" type="submit">Submit dispute</button>
              </form>
            </details>
          )}

          {dis && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
              <p className="font-semibold">Dispute open · {dis.status}</p>
              <Link href={`/dashboard/disputes/${dis.id}/`} className="mt-2 inline-block text-sm font-semibold text-brand-dark underline">View thread →</Link>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Total</h3>
            <p className="mt-1 text-2xl font-bold">{formatPrice(Number(orderRow.totalCents))}</p>
            <p className="mt-1 text-xs text-zinc-500">{orderRow.currency}</p>
          </div>
          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Payment</h3>
            <p className="mt-1 text-zinc-700">Provider: <strong>{orderRow.paymentProvider ?? "—"}</strong></p>
            {pay && <p className="mt-1 text-zinc-700">Status: <strong>{pay.status}</strong></p>}
            {orderRow.paymentRef && <p className="mt-1 break-all text-xs text-zinc-500">Ref: {orderRow.paymentRef}</p>}
          </div>
        </aside>
      </section>
    </section>
  );
}
