import Link from "next/link";
import { categories } from "@/data/categories";

/**
 * CategoryMarquee — infinite strip of category names between sections.
 * Real links; the duplicated track is aria-hidden. CSS animation only,
 * pauses on hover and under prefers-reduced-motion.
 */
export function CategoryMarquee() {
  const row = (hidden: boolean) => (
    <div className="marquee-track" aria-hidden={hidden || undefined}>
      {categories.map((c) => (
        <Link
          key={`${hidden}-${c.slug}`}
          href={`/c/${c.slug}/`}
          tabIndex={hidden ? -1 : undefined}
          className="mega whitespace-nowrap px-6 text-3xl uppercase text-white/20 transition hover:text-acid sm:text-5xl"
        >
          {c.name}
          <span aria-hidden className="ml-10 inline-block h-2 w-2 -translate-y-2 bg-acid/40" />
        </Link>
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden border-y border-white/5 py-6">
      <div className="flex">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
