import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getCategory } from "@/data/categories";
import { getProductsByCategory } from "@/data/products";
import { ProductCard } from "@/components/product-card";
import { SITE_URL } from "@/lib/site";

type Props = { params: { slug: string } };

export const revalidate = 60;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getCategory(params.slug);
  if (!c) return { title: "Not found" };
  return {
    title: c.metaTitle,
    description: c.metaDesc,
    alternates: { canonical: `/c/${c.slug}/` },
    openGraph: { title: c.metaTitle, description: c.metaDesc, url: `${SITE_URL}/c/${c.slug}/` },
  };
}

export default function CategoryPage({ params }: Props) {
  const c = getCategory(params.slug);
  if (!c) notFound();
  const items = getProductsByCategory(c.slug);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Browse", item: `${SITE_URL}/browse/` },
      { "@type": "ListItem", position: 3, name: c.name, item: `${SITE_URL}/c/${c.slug}/` },
    ],
  };
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.name,
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/p/${p.slug}/`,
      name: p.title,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, itemList]) }}
      />

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="container-x py-12">
          <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
            <Link href="/" className="hover:text-zinc-900">Home</Link> /{" "}
            <Link href="/browse/" className="hover:text-zinc-900">Browse</Link> /{" "}
            <span className="text-zinc-900">{c.name}</span>
          </nav>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            <span aria-hidden className="mr-2">{c.emoji}</span>
            {c.name}
          </h1>
          <p className="mt-2 max-w-2xl text-zinc-600">{c.description}</p>
        </div>
      </section>

      <section className="container-x py-12">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-600">
            New listings landing soon — <Link href="/waitlist/" className="text-brand-dark underline">join the waitlist</Link>.
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <li key={p.slug}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
