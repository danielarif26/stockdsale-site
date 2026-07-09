import Link from "next/link";
import { preload } from "react-dom";
import type { Metadata } from "next";
import { categories } from "@/data/categories";
import { getProduct } from "@/data/products";
import { ScrubCanvas } from "@/components/cinema/scrub-canvas";
import { SceneVideo } from "@/components/cinema/scene-video";
import { TrustTriptych } from "@/components/cinema/trust-triptych";
import { DropCard } from "@/components/cinema/drop-card";
import { CheckoutDrawer } from "@/components/cinema/checkout-drawer";
import { CategoryMarquee } from "@/components/cinema/marquee";
import { DropAlerts } from "@/components/cinema/drop-alerts";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Stockd — marketplace for digital goods with free buyer protection" },
  description:
    "Buy AI prompts, Notion templates, design kits, code packs, and digital products from independent creators. Instant download, free buyer protection, crypto and PayPal checkout.",
  alternates: { canonical: "/" },
};

export const revalidate = 60;

/** The six featured drops — real catalog products, in shelf order. */
const FEATURED_SLUGS = [
  "founder-os-notion",
  "prompt-pack-gpt-marketers",
  "saas-figma-kit",
  "next15-saas-boilerplate",
  "make-automation-pack",
  "saas-lifetime-helpchat",
] as const;

const LOOPS = [
  { webm: "/cinema/loops/loop-stocking.webm", mp4: "/cinema/loops/loop-stocking.mp4" },
  { webm: "/cinema/loops/loop-vault.webm", mp4: "/cinema/loops/loop-vault.mp4" },
  { webm: "/cinema/loops/loop-delivery.webm", mp4: "/cinema/loops/loop-delivery.mp4" },
];

const POSTER_SRCSET =
  "/cinema/stocking-poster-640.webp 640w, /cinema/stocking-poster-960.webp 960w, /cinema/stocking-poster.webp 1280w";

export default function HomePage() {
  preload("/cinema/stocking-poster-640.webp", {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: POSTER_SRCSET,
    imageSizes: "100vw",
  });
  const featured = FEATURED_SLUGS.map((slug) => getProduct(slug)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon`,
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: SITE_URL,
    name: SITE_NAME,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/browse/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const productSchemas = featured.map((p) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.subtitle,
    url: `${SITE_URL}/p/${p.slug}/`,
    image: `${SITE_URL}/cinema/hero-shelves.webp`,
    offers: {
      "@type": "Offer",
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/p/${p.slug}/`,
    },
  }));

  return (
    <div className="cinema-root scanlines">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([orgSchema, websiteSchema, ...productSchemas]) }}
      />

      {/* ============ THE STOCKING — scroll-scrubbed hero ============ */}
      <section id="stocking-hero" className="relative h-[300vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          {/* Poster = LCP element. The canvas scrubs frames on top once loaded. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cinema/stocking-poster.webp"
            srcSet={POSTER_SRCSET}
            sizes="100vw"
            alt="An infinite dark warehouse aisle of matte-black shelves stocking themselves with glowing neon-edged crates of digital goods"
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <ScrubCanvas frameCount={64} framePath="/cinema/stocking-frames/f-" sectionId="stocking-hero" />
          {/* Legibility vignette */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/60" />

          <div className="container-x relative flex h-full flex-col justify-end pb-20 sm:pb-24">
            <p className="cinema-eyebrow">Digital goods marketplace — est. on-chain</p>
            <h1 className="mega mt-5 text-[13vw] uppercase text-white sm:text-8xl lg:text-[7.5rem]">
              Buy digital.
              <br />
              <span className="text-acid">Safer by default.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              AI prompts, Notion templates, Figma kits, code packs, courses, automations, SaaS lifetime
              deals and digital services — paid in crypto or card, delivered instantly, every order held
              in free escrow until you say it&rsquo;s right.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/browse/" className="btn-acid">
                Browse the shelves →
              </Link>
              <Link href="/sell/" className="btn-ghost-dark">
                Start selling
              </Link>
            </div>
            <p aria-hidden className="mt-10 font-mono text-[11px] uppercase tracking-[0.3em] text-zinc-600">
              Scroll — the shelves stock themselves ↓
            </p>
          </div>
        </div>
      </section>

      <CategoryMarquee />

      {/* ============ CATEGORY GRID ============ */}
      <section className="container-x py-20 sm:py-28">
        <p className="cinema-eyebrow">The shelves</p>
        <h2 className="mega mt-3 max-w-3xl text-4xl text-white sm:text-6xl">
          Eight aisles. Everything digital.
        </h2>
        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/c/${c.slug}/`}
                className="neon-card group flex h-full flex-col rounded-2xl p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid"
              >
                <span aria-hidden className="text-3xl">
                  {c.emoji}
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-white group-hover:text-acid-soft">
                  {c.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{c.description}</p>
                <span className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-acid opacity-0 transition group-hover:opacity-100 motion-reduce:opacity-100">
                  Open aisle →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ============ FEATURED DROPS ============ */}
      <section className="container-x pb-20 sm:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cinema-eyebrow">Featured drops</p>
            <h2 className="mega mt-3 text-4xl text-white sm:text-6xl">Fresh on the shelf.</h2>
          </div>
          <Link href="/browse/" className="font-mono text-sm uppercase tracking-[0.15em] text-zinc-400 hover:text-acid">
            All products →
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <li key={p.slug}>
              <DropCard
                p={{ slug: p.slug, title: p.title, priceCents: p.priceCents, seller: p.seller.name, emoji: p.emoji }}
                loop={LOOPS[i % LOOPS.length]!}
              />
            </li>
          ))}
        </ul>
      </section>

      <CategoryMarquee />

      {/* ============ THE VAULT — pinned trust triptych ============ */}
      <section id="vault-section" className="relative h-[250vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <SceneVideo webm="/cinema/vault.webm" mp4="/cinema/vault.mp4" poster="/cinema/vault-poster.webp" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-void via-void/80 to-transparent" />
          <div className="container-x relative">
            <div className="max-w-2xl">
              <p className="cinema-eyebrow">The vault</p>
              <h2 className="mega mt-3 text-4xl text-white sm:text-6xl">
                Held safe until <span className="text-acid">you</span> say so.
              </h2>
              <div className="mt-12">
                <TrustTriptych sectionId="vault-section" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ THE DELIVERY — instant delivery ============ */}
      <section className="relative overflow-hidden py-24 sm:py-36">
        <SceneVideo
          webm="/cinema/delivery.webm"
          mp4="/cinema/delivery.mp4"
          poster="/cinema/delivery-poster.webp"
          className="opacity-50"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-void via-void/60 to-void" />
        <div className="container-x relative">
          <p className="cinema-eyebrow">The delivery</p>
          <h2 className="mega mt-3 max-w-3xl text-4xl text-white sm:text-6xl">
            Paid to unpacked in <span className="text-acid">seconds</span>.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300">
            No shipping, no waiting, no &ldquo;check your inbox in 24 hours&rdquo;. The moment payment
            clears, your files, licenses, and access land in your account — templates, prompts, code and
            courses, ready to open.
          </p>
          <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-6">
            {[
              { k: "< 60s", v: "Typical delivery" },
              { k: "24/7", v: "Automated fulfillment" },
              { k: "14 days", v: "Refund window" },
            ].map((s) => (
              <div key={s.v} className="border-l border-acid/30 pl-4">
                <dt className="sr-only">{s.v}</dt>
                <dd className="ticket text-2xl text-acid sm:text-4xl">{s.k}</dd>
                <dd className="mt-1 text-xs uppercase tracking-wide text-zinc-500">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============ SELLER CTA ============ */}
      <section className="container-x py-20 sm:py-28">
        <div className="neon-card relative overflow-hidden rounded-3xl p-10 sm:p-16">
          <div aria-hidden className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-acid/10 blur-3xl" />
          <div className="relative grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="cinema-eyebrow">For creators</p>
              <h2 className="mega mt-3 text-4xl text-white sm:text-5xl">Start selling on Stockd.</h2>
              <p className="mt-5 max-w-prose text-zinc-400">
                Stock your own shelf. 10% commission — 7% on Pro — with crypto and PayPal payouts to 90+
                countries, a free storefront, and an AI listing assistant that writes the boring parts.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/sell/" className="btn-acid">
                  Open your shelf
                </Link>
                <Link href="/waitlist/" className="btn-ghost-dark">
                  Founding seller perks
                </Link>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4">
              {[
                { k: "10%", v: "Default commission" },
                { k: "7%", v: "On Pro plan" },
                { k: "90+", v: "Payout countries" },
                { k: "3 days", v: "Payout cycle" },
              ].map((s) => (
                <div key={s.v} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <dt className="sr-only">{s.v}</dt>
                  <dd className="ticket text-3xl text-acid">{s.k}</dd>
                  <dd className="mt-1 text-sm text-zinc-500">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ============ DROP ALERTS ============ */}
      <section className="border-t border-white/5">
        <div className="container-x grid gap-8 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="cinema-eyebrow">Drop alerts</p>
            <h2 className="mega mt-3 text-3xl text-white sm:text-4xl">First to the shelf.</h2>
            <p className="mt-3 max-w-md text-sm text-zinc-500">
              One email when a new drop lands. No digest, no noise, unsubscribe anytime.
            </p>
          </div>
          <DropAlerts />
        </div>
      </section>

      <CheckoutDrawer />
    </div>
  );
}
