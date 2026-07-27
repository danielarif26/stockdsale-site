import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getCategory } from "@/data/categories";
import { getProductsByCategory } from "@/data/products";
import { blogPosts } from "@/data/blog-posts";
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
  const title = c.metaTitle;
  const description = c.metaDesc;
  return {
    title,
    description,
    alternates: { canonical: `/c/${c.slug}/` },
    openGraph: { title, description, url: `${SITE_URL}/c/${c.slug}/` },
    twitter: { card: "summary_large_image", title, description },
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

      <section className="border-b border-zinc-200 bg-paper">
        <div className="container-x py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
            <Link href="/" className="hover:text-zinc-900">Home</Link> /{" "}
            <Link href="/browse/" className="hover:text-zinc-900">Browse</Link> /{" "}
            <span className="text-zinc-900">{c.name}</span>
          </nav>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            <span aria-hidden className="mr-2">{c.emoji}</span>
            {c.name}
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-600">{c.description}</p>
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

      <section className="container-x pb-16">
        <div className="grid gap-10 border-t border-zinc-200 pt-10 md:grid-cols-3">
          <div className="md:col-span-2">
            <h2 className="text-xl font-semibold tracking-tight">About {c.name} on Stockd</h2>
            <p className="mt-3 leading-relaxed text-zinc-700">
              {c.description} Every {c.name.toLowerCase()} listing on Stockd is a digital product:
              you download it instantly once payment clears, with no physical shipping. Orders are
              covered by free buyer protection — funds stay in escrow until you confirm delivery,
              and there is a 14-day refund window for any verified problem.
            </p>
            <p className="mt-3 leading-relaxed text-zinc-700">
              Browse the listings above, or read each product page for what&rsquo;s included,
              compatibility, licence terms, and support details before you buy. Prices are shown in
              USD and you can pay with crypto (Binance Pay) or PayPal.
            </p>
            <p className="mt-4 text-sm text-zinc-600">
              New here? See <Link href="/about/" className="text-brand-dark hover:underline">how Stockd works</Link>,{" "}
              the <Link href="/refund-policy/" className="text-brand-dark hover:underline">refund policy</Link>, or{" "}
              <Link href="/sell/" className="text-brand-dark hover:underline">start selling</Link>.
            </p>
          </div>
          <aside>
            {(() => {
              const related = blogPosts.filter((b) => b.category.href === `/c/${c.slug}/`);
              if (related.length === 0) return null;
              return (
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-zinc-900">From the blog</h2>
                  <ul className="mt-3 space-y-2 text-sm">
                    {related.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/blog/${b.slug}/`} className="text-zinc-700 hover:text-brand-dark hover:underline">
                          {b.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
            <h2 className="text-sm font-semibold text-zinc-900">Other categories</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {categories
                .filter((x) => x.slug !== c.slug)
                .map((x) => (
                  <li key={x.slug}>
                    <Link href={`/c/${x.slug}/`} className="text-zinc-700 hover:text-brand-dark hover:underline">
                      <span aria-hidden className="mr-1.5">{x.emoji}</span>
                      {x.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
