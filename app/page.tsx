import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Zap, Lock, Bitcoin } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { CategoryGrid } from "@/components/category-grid";
import { listLiveProducts } from "@/lib/products-source";
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Stockd — marketplace for digital goods with free buyer protection" },
  description:
    "Buy AI prompts, Notion templates, design kits, code packs, and digital products from independent creators. Instant download, free buyer protection, crypto and PayPal checkout.",
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function HomePage() {
  const all = await listLiveProducts(16);
  const featured = all.slice(0, 8);
  // Newest listings after the featured shelf; no rating-based sort until real reviews exist.
  const latest = all.slice(8, 16).length >= 4 ? all.slice(8, 16) : all.slice(0, 8);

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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([orgSchema, websiteSchema]) }} />

      {/* HERO — staged entrance, display type, dot-eyebrow */}
      <section className="relative overflow-hidden hero-glow text-white">
        <div className="absolute inset-0 grain opacity-40" aria-hidden />
        <div className="container-x relative pt-20 pb-28 sm:pt-32 sm:pb-40">
          <span className="rise chip border-white/20 bg-white/10 text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" /> Now opening — early access
          </span>
          <h1 className="rise rise-1 mt-7 max-w-4xl font-display text-[42px] font-bold leading-[1.02] sm:text-7xl">
            Buy digital.{" "}
            <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">Safer by default.</span>
          </h1>
          <p className="rise rise-2 mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
            A premium marketplace for legal digital goods — AI prompts, templates, design kits, courses, software licenses, and SaaS deals. Pay with crypto. Free buyer protection on every order.
          </p>
          <div className="rise rise-3 mt-9 flex flex-wrap gap-3">
            <Link href="/browse/" className="btn-brand">
              Explore marketplace <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/sell/" className="btn-outline border-white/15 bg-white/10 text-white hover:bg-white/20">
              Sell on Stockd
            </Link>
          </div>

          <ul className="rise rise-4 mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand" /> Free buyer protection</li>
            <li className="flex items-center gap-2"><Bitcoin className="h-4 w-4 text-brand" /> Pay with crypto</li>
            <li className="flex items-center gap-2"><Zap className="h-4 w-4 text-brand" /> Instant delivery</li>
            <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-brand" /> Verified-purchase reviews</li>
          </ul>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">From AI prompts to landing-page kits.</h2>
          </div>
          <Link href="/browse/" className="hidden text-sm font-semibold text-zinc-900 hover:text-brand-dark sm:block">See all →</Link>
        </div>
        <div className="mt-10"><CategoryGrid /></div>
      </section>

      {/* FEATURED */}
      <section className="container-x py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Featured drops</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Hand-picked digital goods.</h2>
          </div>
          <Link href="/browse/" className="hidden text-sm font-semibold text-zinc-900 hover:text-brand-dark sm:block">See all →</Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (<li key={p.slug}><ProductCard p={p} /></li>))}
        </ul>
      </section>

      {/* TRUST band */}
      <section className="border-y border-zinc-200/70 bg-paper">
        <div className="container-x grid gap-8 py-20 md:grid-cols-3">
          <Trust icon={ShieldCheck} title="Free buyer protection" body="Money is held in escrow until you confirm delivery. Always free. No premium tier." />
          <Trust icon={Zap} title="24-hour dispute response" body="If something goes wrong, our team responds within 24 hours — or you get an automatic credit." />
          <Trust icon={Lock} title="Verified-purchase reviews only" body="Only buyers who paid can review. Sellers can&rsquo;t see reviewer identities for 7 days." />
        </div>
      </section>

      {/* NEW ON THE SHELVES */}
      <section className="container-x py-20">
        <p className="eyebrow">New on the shelves</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Fresh stock, just listed.</h2>
        <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {latest.map((p) => (<li key={p.slug}><ProductCard p={p} /></li>))}
        </ul>
      </section>

      {/* SELLER CTA */}
      <section className="container-x pb-24">
        <div className="overflow-hidden rounded-[36px] hero-glow p-10 text-white sm:p-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Sellers. Keep more of every sale.</h2>
              <p className="mt-4 max-w-prose text-lg text-zinc-300">
                10% commission, dropping to <strong className="text-white">7% on Pro</strong>. Crypto and PayPal payouts. Free analytics. Free storefront. AI-powered listing assistant.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/sell/" className="btn-brand">Start selling</Link>
                <Link href="/waitlist/" className="btn-outline border-white/15 bg-white/10 text-white hover:bg-white/20">Founding seller perks</Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k: "10%", v: "Default commission" },
                { k: "7%", v: "On Pro plan" },
                { k: "90+", v: "Payout countries" },
                { k: "3 days", v: "Fast payout cycle" },
              ].map((s) => (
                <div key={s.v} className="rounded-3xl border border-white/15 bg-white/5 p-5 backdrop-blur">
                  <div className="ticket text-3xl font-medium text-emerald-300">{s.k}</div>
                  <div className="mt-1 text-sm text-zinc-400">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Trust({ icon: Icon, title, body }: { icon: typeof ShieldCheck; title: string; body: string }) {
  return (
    <div>
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-brand">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-600">{body}</p>
    </div>
  );
}
