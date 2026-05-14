import Link from "next/link";
import { categories } from "@/data/categories";

export function CategoryGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/c/${c.slug}/`}
            className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="text-2xl" aria-hidden>{c.emoji}</span>
            <span className="mt-2 text-sm font-semibold text-zinc-900 group-hover:text-brand-dark">
              {c.name}
            </span>
            <span className="mt-1 line-clamp-2 text-xs text-zinc-500">{c.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
