import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { listLiveProducts } from "@/lib/products-source";
import { categories } from "@/data/categories";

export const metadata: Metadata = {
  title: "Browse digital goods",
  description: "Browse the full Stockd marketplace — AI prompts, templates, design kits, code packs, courses, and SaaS deals.",
  alternates: { canonical: "/browse/" },
};

export const revalidate = 60;

export default async function BrowsePage() {
  const items = await listLiveProducts(48);

  return (
    <>
      <section className="border-b border-zinc-200 bg-paper">
        <div className="container-x py-12 sm:py-16">
          <p className="eyebrow">Marketplace</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Browse the shelves</h1>
          <p className="mt-3 max-w-2xl text-zinc-600">
            Every product on Stockd ships with free buyer protection. Filter by category to narrow the shelves.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            <li>
              <Link href="/browse/" className="chip border-ink bg-ink text-white">
                All
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/c/${c.slug}/`} className="chip transition hover:border-zinc-300 hover:bg-zinc-50">
                  <span aria-hidden>{c.emoji}</span> {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-12">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
