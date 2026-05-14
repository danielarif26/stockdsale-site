import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ShieldCheck, Zap, Lock, Check } from "lucide-react";
import { getProductBySlug } from "@/lib/products-source";
import { products as sampleProducts } from "@/data/products";
import { getCategory } from "@/data/categories";
import { ProductCard } from "@/components/product-card";
import { BuyButton } from "@/components/buy-button";
import { getCurrentUser } from "@/lib/session";
import { formatPrice, pct } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";

type Props = { params: { slug: string } };

// Revalidate every 60s — fresh DB-backed products without going fully dynamic.
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  if (!p) return { title: "Not found" };
  return {
    title: p.title,
    description: p.subtitle,
    alternates: { canonical: `/p/${p.slug}/` },
    openGraph: {
      title: p.title,
      description: p.subtitle,
      url: `${SITE_URL}/p/${p.slug}/`,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const [p, user] = await Promise.all([getProductBySlug(params.slug), getCurrentUser().catch(() => null)]);
  if (!p) notFound();
  const cat = getCategory(p.category);
  const off = p.compareAtCents ? pct(p.priceCents, p.compareAtCents) : 0;
  const related = sampleProducts.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  const liveInDb = p.source === "db";
  const signedIn = Boolean(user);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description,
    sku: p.slug,
    brand: { "@type": "Brand", name: p.seller.name },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/p/${p.slug}/`,
      priceCurrency: "USD",
      price: (p.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
    },
    aggregateRating:
      p.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: p.rating,
            reviewCount: p.ratingCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Browse", item: `${SITE_URL}/browse/` },
      cat ? { "@type": "ListItem", position: 3, name: cat.name, item: `${SITE_URL}/c/${cat.slug}/` } : null,
      { "@type": "ListItem", position: cat ? 4 : 3, name: p.title, item: `${SITE_URL}/p/${p.slug}/` },
    ].filter(Boolean),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productSchema, breadcrumb, faqSchema]) }}
      />

      <section className="container-x pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-900">Home</Link> /{" "}
          <Link href="/browse/" className="hover:text-zinc-900">Browse</Link>
          {cat && (
            <>
              {" "}/ <Link href={`/c/${cat.slug}/`} className="hover:text-zinc-900">{cat.name}</Link>
            </>
          )}
          {" "}/ <span className="text-zinc-900">{p.title}</span>
        </nav>
      </section>

      <section className="container-x py-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br text-9xl ${p.bg}`} aria-hidden>
            <span>{p.emoji}</span>
            {off > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-zinc-950 px-3 py-1 text-sm font-semibold text-white">
                -{off}% off
              </span>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-500">
              {cat?.name} · by{" "}
              <Link className="text-zinc-900 hover:text-brand-dark" href={`/s/${p.seller.handle}/`}>
                {p.seller.name}
              </Link>
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{p.title}</h1>
            <p className="mt-3 text-zinc-600">{p.subtitle}</p>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="flex items-center gap-1 font-semibold text-zinc-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {p.rating.toFixed(1)}
              </span>
              <span className="text-zinc-500">({p.ratingCount} verified reviews)</span>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-bold">{formatPrice(p.priceCents)}</span>
              {p.compareAtCents && (
                <span className="text-lg text-zinc-400 line-through">{formatPrice(p.compareAtCents)}</span>
              )}
            </div>

            <BuyButton slug={p.slug} liveInDb={liveInDb} signedIn={signedIn} />
            {liveInDb ? (
              <p className="mt-2 text-xs text-zinc-500">
                Pay with crypto via Binance Pay. Free buyer protection on every order.
              </p>
            ) : (
              <p className="mt-2 text-xs text-zinc-500">
                Sample listing — checkout opens at public launch. <Link className="underline" href="/waitlist/">Join waitlist</Link>.
              </p>
            )}

            <ul className="mt-8 space-y-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-zinc-700">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" /> {f}
                </li>
              ))}
            </ul>

            <div className="mt-8 grid gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
              <p className="flex items-center gap-2 text-zinc-700">
                <ShieldCheck className="h-4 w-4 text-brand" />
                <span>Free buyer protection — money in escrow until delivery confirmed.</span>
              </p>
              <p className="flex items-center gap-2 text-zinc-700">
                <Zap className="h-4 w-4 text-brand" />
                <span>Instant digital delivery the second your payment clears.</span>
              </p>
              <p className="flex items-center gap-2 text-zinc-700">
                <Lock className="h-4 w-4 text-brand" />
                <span>14-day refund window for any verified problem.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="grid gap-12 md:grid-cols-3">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-semibold tracking-tight">About this item</h2>
            <p className="mt-3 leading-relaxed text-zinc-700">{p.description}</p>

            {p.faq.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl font-semibold tracking-tight">FAQ</h2>
                <dl className="mt-4 divide-y divide-zinc-200">
                  {p.faq.map((f) => (
                    <div key={f.q} className="py-4">
                      <dt className="font-semibold">{f.q}</dt>
                      <dd className="mt-1 text-zinc-700">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-zinc-900">About the seller</h3>
              <p className="mt-2 text-sm text-zinc-700">{p.seller.name}</p>
              <Link href={`/s/${p.seller.handle}/`} className="mt-3 inline-block text-sm font-semibold text-brand-dark hover:underline">
                Visit storefront →
              </Link>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-zinc-900">Stockd buyer protection</h3>
              <p className="mt-2 text-sm text-zinc-700">
                Every order on Stockd is protected — for free. If anything goes wrong, our team responds within 24 hours.
              </p>
              <Link href="/refund-policy/" className="mt-3 inline-block text-sm font-semibold text-brand-dark hover:underline">
                Read the policy →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x pb-16">
          <h2 className="text-2xl font-semibold tracking-tight">Related in {cat?.name}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug}>
                <ProductCard p={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
