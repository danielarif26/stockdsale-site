import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Zap, Lock, Check } from "lucide-react";
import { getProductBySlug } from "@/lib/products-source";
import { products as sampleProducts } from "@/data/products";
import { getCategory } from "@/data/categories";
import { ProductCard } from "@/components/product-card";
import { BuyButton } from "@/components/buy-button";
import { getCurrentUser } from "@/lib/session";
import { formatPrice, pct } from "@/lib/utils";
import { SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

type Props = { params: { slug: string } };

// Revalidate every 60s — fresh DB-backed products without going fully dynamic.
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  if (!p) return { title: "Not found" };
  const title = p.title;
  const description =
    (p as typeof p & { metaDescription?: string }).metaDescription ?? p.subtitle;
  return {
    title,
    description,
    alternates: { canonical: `/p/${p.slug}/` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/p/${p.slug}/`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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
    category: cat?.name,
    brand: { "@type": "Brand", name: p.seller.name },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/p/${p.slug}/`,
      priceCurrency: "USD",
      price: (p.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
    },
    // No aggregateRating: only re-add once a real reviews table exists with
    // verified-purchase reviews (see SEO_IMPLEMENTATION_PLAN.md, step 10).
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
          <div className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl border border-zinc-200/60 bg-gradient-to-br text-9xl ${p.bg}`} aria-hidden>
            <span className="drop-shadow-[0_8px_24px_rgba(0,0,0,0.10)]">{p.emoji}</span>
            {off > 0 && (
              <span className="ticket absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-sm font-medium text-white">
                -{off}% off
              </span>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-zinc-500">
              {cat?.name} · by <span className="text-zinc-900">{p.seller.name}</span>
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{p.title}</h1>
            <p className="mt-3 text-zinc-600">{p.subtitle}</p>

            <div className="ticket mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-medium">{formatPrice(p.priceCents)}</span>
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

            <h2 className="mt-10 text-2xl font-semibold tracking-tight">What you get</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-zinc-900">Who it&rsquo;s for</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  Buyers looking for {cat?.name?.toLowerCase() ?? "digital goods"}. See the feature
                  list above for what&rsquo;s included.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-900">Delivery method</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  Digital download. Access opens on your order page once payment clears — nothing
                  ships physically.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-900">Compatibility</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  Check the description and FAQ above for the specific software or versions this
                  product requires before you buy.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-900">Licence</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  Use by the purchasing account. Redistribution or resale is not permitted unless the
                  seller states otherwise. See the{" "}
                  <Link href="/terms/" className="text-brand-dark hover:underline">Terms</Link>.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-900">Refunds</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  14-day refund window for a verified problem. See the{" "}
                  <Link href="/refund-policy/" className="text-brand-dark hover:underline">refund policy</Link>.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-zinc-900">Support</dt>
                <dd className="mt-1 text-sm text-zinc-700">
                  Questions before buying?{" "}
                  <Link href="/contact/" className="text-brand-dark hover:underline">Contact support</Link>{" "}
                  or email{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-brand-dark hover:underline">{SUPPORT_EMAIL}</a>.
                </dd>
              </div>
            </dl>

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
              <p className="mt-3 text-xs text-zinc-500">
                Seller storefronts are coming soon. Meanwhile, browse more in{" "}
                {cat ? (
                  <Link href={`/c/${cat.slug}/`} className="font-semibold text-brand-dark hover:underline">{cat.name}</Link>
                ) : (
                  <Link href="/browse/" className="font-semibold text-brand-dark hover:underline">the marketplace</Link>
                )}
                .
              </p>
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
