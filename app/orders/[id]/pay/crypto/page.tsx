import { notFound, redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { Clock, Copy, Upload, ShieldCheck } from "lucide-react";
import { db } from "@/db/client";
import { cryptoPayments, orders } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { submitCryptoProof } from "@/lib/actions/crypto-payments";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { id: string }; searchParams: { cp?: string } };

export default async function CryptoPayPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const cpId = searchParams.cp;
  if (!cpId) redirect("/dashboard/orders/");

  const cp = (await db.select().from(cryptoPayments).where(eq(cryptoPayments.id, cpId)).limit(1))[0];
  if (!cp || cp.orderId !== params.id) notFound();

  const order = (await db.select().from(orders).where(and(eq(orders.id, cp.orderId), eq(orders.buyerId, user.id))).limit(1))[0];
  if (!order) notFound();

  const expired = cp.expiresAt.getTime() < Date.now();
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(cp.address)}`;
  const expectedCrypto = cp.cryptoAmount ? `${cp.cryptoAmount} ${cp.currency}` : `${formatPrice(Number(cp.fiatAmountCents))} worth of ${cp.currency}`;

  return (
    <section className="container-x py-12">
      <p className="text-xs text-zinc-500">Order {order.id.slice(0, 8)}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Pay with {cp.currency} ({cp.network})</h1>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.1fr_1fr]">
        <div className="card p-6">
          <h2 className="text-lg font-semibold">1 — Send the payment</h2>
          <div className="mt-4 grid items-start gap-6 sm:grid-cols-[auto_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrSrc} alt="Wallet QR" width={240} height={240} className="rounded-2xl border border-zinc-200" />
            <div>
              <p className="text-sm text-zinc-600">Send exactly</p>
              <p className="mt-1 text-2xl font-bold">{expectedCrypto}</p>
              <p className="mt-3 text-sm text-zinc-600">to this {cp.network} address</p>
              <div className="mt-1 flex items-center gap-2 rounded-xl bg-zinc-50 p-3">
                <code className="break-all text-xs">{cp.address}</code>
                <CopyButton value={cp.address} />
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
                <Clock className="h-3.5 w-3.5" /> Expires {new Date(cp.expiresAt).toLocaleString()} {expired && <span className="font-semibold text-red-600">— EXPIRED</span>}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Rate snapshot: 1 {cp.currency} ≈ ${cp.rateSnapshot ?? "—"} ({cp.rateSource ?? "no source"})</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold">2 — Submit your transaction</h2>
          <p className="mt-1 text-sm text-zinc-600">After paying, give us the transaction hash. Admin verifies on-chain.</p>
          <form action={submitCryptoProof} className="mt-4 space-y-3">
            <input type="hidden" name="paymentId" value={cp.id} />
            <label className="block">
              <span className="text-sm font-medium">Transaction hash</span>
              <input name="txHash" required minLength={6} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" placeholder="0xabc... / TX..." />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Screenshot URL (optional)</span>
              <input name="proofUrl" type="url" placeholder="https://..." className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
              <span className="mt-1 block text-xs text-zinc-500">Upload your screenshot to imgur / Drive / S3 and paste the URL.</span>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Note (optional)</span>
              <textarea name="buyerNote" rows={2} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
            </label>
            <button className="btn-brand w-full" type="submit">
              <Upload className="h-4 w-4" /> Submit for verification
            </button>
          </form>
          <p className="mt-3 flex items-center gap-2 text-xs text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Funds held by Stockd until delivery is confirmed.
          </p>
        </div>
      </div>
    </section>
  );
}

function CopyButton({ value }: { value: string }) {
  // Server component — render a tiny client island for the actual click handler.
  return (
    <CopyClient value={value} />
  );
}

import dynamicImport from "next/dynamic";
const CopyClient = dynamicImport(() => import("@/components/copy-button"), { ssr: false });
