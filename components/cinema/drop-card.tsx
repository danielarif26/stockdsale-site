"use client";

import { useRef, useState } from "react";
import { formatPrice } from "@/lib/utils";
import type { DrawerProduct } from "./checkout-drawer";

/**
 * DropCard — a real crawlable <a> to /p/<slug>/, progressively enhanced:
 * on hover/focus a muted loop video loads (only then — nothing preloads)
 * and plays. "Add to cart" opens the checkout drawer without leaving the page.
 */
export function DropCard({ p, loop }: { p: DrawerProduct; loop: { webm: string; mp4: string } }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  function enter() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setHovered(true);
    // video mounts on first hover; play on subsequent hovers
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  }
  function leave() {
    videoRef.current?.pause();
  }

  function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent<DrawerProduct>("stockd:add-to-cart", { detail: p }));
  }

  return (
    <a
      href={`/p/${p.slug}/`}
      className="neon-card group relative flex h-full flex-col overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid"
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      data-testid="drop-card"
    >
      {/* Media well — fixed aspect, zero CLS */}
      <div className="relative aspect-square w-full overflow-hidden bg-graphite">
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center text-7xl transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
        >
          {p.emoji}
        </span>
        {hovered && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-60 group-focus-visible:opacity-60"
            muted
            loop
            playsInline
            preload="none"
            autoPlay
            aria-hidden
            data-testid="card-loop"
          >
            <source src={loop.webm} type="video/webm" />
            <source src={loop.mp4} type="video/mp4" />
          </video>
        )}
        <span className="ticket absolute right-3 top-3 z-10 inline-flex items-center gap-1 border border-acid/40 bg-black/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.15em] text-acid backdrop-blur">
          ⚡ Instant
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-white group-hover:text-acid-soft">
          {p.title}
        </h3>
        <p className="mt-1 text-xs text-zinc-500">by {p.seller}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <span className="ticket text-base font-medium text-acid">{formatPrice(p.priceCents)}</span>
          <button
            type="button"
            onClick={addToCart}
            className="rounded-full border border-acid/50 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-acid transition hover:bg-acid hover:text-[#0a0f0b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid"
            data-testid="add-to-cart"
          >
            Add to cart
          </button>
        </div>
      </div>
    </a>
  );
}
