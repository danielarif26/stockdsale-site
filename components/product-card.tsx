import Link from "next/link";
import { ShieldCheck, Download } from "lucide-react";
import { formatPrice, pct } from "@/lib/utils";

/** Minimal shape a card needs — satisfied by both sample `Product` and DB-backed `ListProduct`. */
export type CardProduct = {
  slug: string;
  title: string;
  priceCents: number;
  compareAtCents?: number;
  seller: { name: string };
  emoji: string;
  bg: string;
};

export function ProductCard({ p }: { p: CardProduct }) {
  const off = p.compareAtCents ? pct(p.priceCents, p.compareAtCents) : 0;
  return (
    <Link
      href={`/p/${p.slug}/`}
      className="group block h-full overflow-hidden rounded-3xl border border-zinc-200/80 bg-white transition duration-300 will-change-transform hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[0_24px_60px_-30px_rgba(12,18,16,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className={`relative flex aspect-square w-full items-center justify-center bg-gradient-to-br text-7xl ${p.bg}`} aria-hidden>
        <span className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          {p.emoji}
        </span>
        {off > 0 && (
          <span className="ticket absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white">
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
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-200 pt-3">
          <div className="ticket flex items-baseline gap-2">
            <span className="text-[15px] font-medium text-zinc-900">{formatPrice(p.priceCents)}</span>
            {p.compareAtCents && (<span className="text-xs text-zinc-400 line-through">{formatPrice(p.compareAtCents)}</span>)}
          </div>
          <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
            <Download className="h-3 w-3" /> Instant
          </span>
        </div>
      </div>
    </Link>
  );
}
