"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/utils";

export type DrawerProduct = {
  slug: string;
  title: string;
  priceCents: number;
  seller: string;
  emoji: string;
};

/**
 * CheckoutDrawer — opens from "Add to cart" on any drop card.
 * Three payment methods:
 *  - Card via Stripe: creates a Checkout Session server-side, redirects
 *  - Crypto (Binance Pay): existing live flow on the product checkout page
 *  - PayPal: existing live flow on the product checkout page
 */
export function CheckoutDrawer() {
  const [product, setProduct] = useState<DrawerProduct | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onAdd(e: Event) {
      setError(null);
      setProduct((e as CustomEvent<DrawerProduct>).detail);
    }
    window.addEventListener("stockd:add-to-cart", onAdd);
    return () => window.removeEventListener("stockd:add-to-cart", onAdd);
  }, []);

  useEffect(() => {
    if (!product) return;
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setProduct(null);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product]);

  const payWithCard = useCallback(async () => {
    if (!product) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: product.slug }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Could not start checkout");
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout");
      setBusy(false);
    }
  }, [product]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Checkout — ${product.title}`}>
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close checkout"
        onClick={() => setProduct(null)}
        className="absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-sm"
        tabIndex={-1}
      />
      {/* panel */}
      <aside
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-acid/20 bg-[#0a100d] text-white shadow-[0_0_80px_-20px_rgba(166,255,46,0.3)]"
        data-testid="checkout-drawer"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <span className="cinema-eyebrow">Checkout</span>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setProduct(null)}
            className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-zinc-300 transition hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid"
          >
            Esc / Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="neon-card flex items-center gap-4 rounded-2xl p-4">
            <span aria-hidden className="flex h-14 w-14 items-center justify-center bg-graphite text-3xl">
              {product.emoji}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{product.title}</p>
              <p className="text-xs text-zinc-500">by {product.seller}</p>
              <p className="ticket mt-1 text-lg text-acid">{formatPrice(product.priceCents)}</p>
            </div>
          </div>

          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Pay with</p>
          <div className="mt-3 space-y-3">
            <button
              type="button"
              onClick={payWithCard}
              disabled={busy}
              className="btn-acid w-full justify-between disabled:opacity-60"
              data-testid="pay-stripe"
            >
              <span>Card — via Stripe</span>
              <span className="font-mono text-xs">{busy ? "Starting…" : "Visa · MC · Amex"}</span>
            </button>
            <a href={`/p/${product.slug}/checkout/`} className="btn-ghost-dark w-full justify-between" data-testid="pay-crypto">
              <span>Crypto — Binance Pay</span>
              <span className="font-mono text-xs text-zinc-400">USDT · BTC · BNB</span>
            </a>
            <a href={`/p/${product.slug}/checkout/`} className="btn-ghost-dark w-full justify-between" data-testid="pay-paypal">
              <span>PayPal</span>
              <span className="font-mono text-xs text-zinc-400">Balance · Card</span>
            </a>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="mt-6 rounded-xl border border-acid/20 bg-acid/5 p-4 text-sm leading-relaxed text-zinc-300">
            <p className="font-semibold text-acid">Free escrow buyer protection</p>
            <p className="mt-1">
              Every order is covered — including card payments. Funds stay in escrow until you confirm
              delivery, with a 14-day refund window and 24-hour dispute response.
            </p>
          </div>
        </div>

        <p className="border-t border-white/10 px-6 py-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600">
          Instant delivery after payment clears
        </p>
      </aside>
    </div>
  );
}
