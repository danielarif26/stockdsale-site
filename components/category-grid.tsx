import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/categories";

export function CategoryGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/c/${c.slug}/`}
            className="group relative flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_16px_40px_-24px_rgba(12,18,16,0.3)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span className="text-2xl" aria-hidden>{c.emoji}</span>
            <span className="mt-2 text-sm font-semibold text-zinc-900 group-hover:text-brand-dark">
              {c.name}
            </span>
            <span className="mt-1 line-clamp-2 text-xs text-zinc-500">{c.description}</span>
            <ArrowUpRight
              aria-hidden
              className="absolute right-3.5 top-3.5 h-4 w-4 text-zinc-300 transition group-hover:text-brand"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
