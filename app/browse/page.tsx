import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { products } from "@/data/products";
import { categories } from "@/data/categories";

export const metadata: Metadata = {
  title: "Browse digital goods",
  description: "Browse the full Stockd marketplace — AI prompts, templates, design kits, code packs, courses, and SaaS deals.",
  alternates: { canonical: "/browse/" },
};

export default function BrowsePage() {
  return (
    <>
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="container-x py-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Browse the marketplace</h1>
          <p className="mt-2 max-w-2xl text-zinc-600">
            Every product on Stockd ships with free buyer protection. Filter by category to narrow the shelves.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            <li>
              <Link href="/browse/" className="chip border-zinc-900 bg-zinc-900 text-white">
                All
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/c/${c.slug}/`} className="chip">
                  <span aria-hidden>{c.emoji}</span> {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-12">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
