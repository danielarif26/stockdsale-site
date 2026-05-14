import { notFound } from "next/navigation";
import { eq, and, asc } from "drizzle-orm";
import { ShieldCheck, Bitcoin } from "lucide-react";
import { db } from "@/db/client";
import { products, cryptoWallets } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { getFeeSettings, getPayPalSettings } from "@/lib/settings";
import { computeFees } from "@/lib/fees";
import { startCryptoCheckout } from "@/lib/actions/checkout-crypto";
import { startPaypalCheckout } from "@/lib/actions/checkout-paypal";
import { paypalConfigured } from "@/lib/paypal";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function CheckoutPage({ params }: Props) {
  await requireUser();

  const product = (
    await db
      .select()
      .from(products)
      .where(and(eq(products.slug, params.slug), eq(products.status, "live")))
      .limit(1)
  )[0];
  if (!product) notFound();

  const [fees, paypal, wallets] = await Promise.all([
    getFeeSettings(),
    getPayPalSettings(),
    db.select().from(cryptoWallets).where(eq(cryptoWallets.isActive, true)).orderBy(asc(cryptoWallets.sortOrder)),
  ]);

  const breakdown = computeFees(Number(product.priceCents), fees);

  return (
    <section className="container-x py-10">
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
          <p className="mt-2 text-sm text-zinc-600">Free buyer protection. Funds held in escrow until delivery confirmed.</p>

          <h2 className="mt-8 text-lg font-semibold">Pay with crypto</h2>
          <p className="mt-1 text-sm text-zinc-600">Choose a wallet. We hold the payment in escrow.</p>

          {wallets.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-600">
              Crypto checkout is temporarily unavailable. Please contact support.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {wallets.map((w) => (
                <li key={w.id} className="card p-4">
                  <form action={startCryptoCheckout} className="flex items-center justify-between gap-3">
                    <input type="hidden" name="slug" value={product.slug} />
                    <input type="hidden" name="walletId" value={w.id} />
                    <div>
                      <p className="font-semibold">
                        <Bitcoin className="mr-1 inline h-4 w-4" />
                        {w.label}
                        <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs">{w.currency} · {w.network}</span>
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">Payment window: {w.expiryMinutes} min{w.networkFeeNote ? ` · ${w.networkFeeNote}` : ""}</p>
                    </div>
                    <button type="submit" className="btn-brand">Pay {formatPrice(breakdown.buyerTotalCents)}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          {paypal.enabled && paypalConfigured && (
            <div className="mt-10">
              <h2 className="text-lg font-semibold">Pay with PayPal <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">beta · manual review</span></h2>
              <p className="mt-1 text-sm text-zinc-600">You&rsquo;ll be redirected to PayPal to approve, then back to your order.</p>
              <form action={startPaypalCheckout} className="mt-3">
                <input type="hidden" name="slug" value={product.slug} />
                <button type="submit" className="btn-outline">Continue with PayPal — {formatPrice(breakdown.buyerTotalCents)}</button>
              </form>
            </div>
          )}
          {paypal.enabled && !paypalConfigured && (
            <p className="mt-10 text-sm text-zinc-500">PayPal is enabled in admin but env vars (PAYPAL_CLIENT_ID / PAYPAL_SECRET) are not set.</p>
          )}
        </div>

        <aside className="card sticky top-20 h-fit p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <p className="mt-1 text-sm text-zinc-600">{product.title}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex justify-between"><span>Subtotal</span><span>{formatPrice(breakdown.subtotalCents)}</span></li>
            <li className="flex justify-between text-zinc-600"><span>Buyer service fee</span><span>{formatPrice(breakdown.buyerServiceFeeCents)}</span></li>
            <li className="flex justify-between border-t border-zinc-200 pt-2 text-base font-semibold">
              <span>Total</span><span>{formatPrice(breakdown.buyerTotalCents)}</span>
            </li>
          </ul>
          <div className="mt-6 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-900">
            <ShieldCheck className="mr-1 inline h-4 w-4" />
            Buyer protection — money held by Stockd until your order is delivered.
          </div>
        </aside>
      </div>
    </section>
  );
}
