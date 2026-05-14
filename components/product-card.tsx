import Link from "next/link";
import { Star, ShieldCheck } from "lucide-react";
import type { Product } from "@/data/products";
import { formatPrice, pct } from "@/lib/utils";

export function ProductCard({ p }: { p: Product }) {
  const off = p.compareAtCents ? pct(p.priceCents, p.compareAtCents) : 0;
  return (
    <Link
      href={`/p/${p.slug}/`}
      className="group block overflow-hidden rounded-3xl border border-zinc-200/80 bg-white transition will-change-transform hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)]"
    >
      <div className={`relative flex aspect-square w-full items-center justify-center bg-gradient-to-br text-7xl ${p.bg}`} aria-hidden>
        <span className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.08)]">{p.emoji}</span>
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-white">
            -{off}%
          </span>
        )}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 backdrop-blur">
          <ShieldCheck className="h-3 w-3 text-brand" /> Protected
        </span>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-[15px] font-semibold tracking-tight text-zinc-900 group-hover:text-brand-dark">
          {p.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-zinc-500">by {p.seller.name}</p>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-zinc-900">{formatPrice(p.priceCents)}</span>
            {p.compareAtCents && (<span className="text-xs text-zinc-400 line-through">{formatPrice(p.compareAtCents)}</span>)}
          </div>
          <div className="flex items-center gap-1 text-xs text-zinc-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-zinc-900">{p.rating.toFixed(1)}</span>
            <span className="text-zinc-400">({p.ratingCount})</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
