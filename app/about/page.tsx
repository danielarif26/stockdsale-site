import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Heart, Lock, Globe } from "lucide-react";
import { SITE_NAME, SITE_URL, SITE_DESC, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Our Digital Marketplace",
  description: "Stockd is the trusted marketplace for digital goods. We exist to make digital commerce safer, fairer, and creator-friendly.",
  alternates: { canonical: "/about/" },
};

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESC,
  contactPoint: {
    "@type": "ContactPoint",
    email: SUPPORT_EMAIL,
    contactType: "customer service",
  },
};

export default function AboutPage() {
  return (
    <article className="container-x prose prose-tight max-w-3xl py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      <span className="eyebrow">About</span>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">A digital marketplace people can actually trust.</h1>
      <p className="mt-4 text-lg text-zinc-700">
        Stockd is built on a simple idea: buying digital goods online should not feel like a gamble. For too long, the
        biggest digital marketplaces have hidden basic buyer protection behind paid tiers, dragged disputes for weeks, and
        looked the other way while sellers offloaded stolen accounts and pirated software.
      </p>
      <p className="mt-4 text-zinc-700">
        We&rsquo;re building a different kind of marketplace — one where buyer protection is free, disputes get a
        24-hour first response, every review comes from a verified purchase, and creators are treated like first-class
        citizens, not catalog entries.
      </p>

      <h2 className="mt-10 text-2xl font-semibold tracking-tight">What Stockd carries</h2>
      <p className="mt-3 text-zinc-700">
        Creator-made digital goods: AI prompt packs, agent workflows, Notion templates, Figma kits, code packs, courses,
        ebooks, and automation packs. Vendor-authorized SaaS deals and software licenses where resale is explicitly
        permitted.
      </p>

      <h2 className="mt-10 text-2xl font-semibold tracking-tight">What Stockd will never carry</h2>
      <p className="mt-3 text-zinc-700">
        No stolen accounts. No shared subscriptions sold to strangers. No pirated software. No grey-market keys. No
        anything that violates the platform of origin&rsquo;s terms or any law. We&rsquo;d rather grow more slowly than
        grow on a foundation we&rsquo;ll regret.
      </p>

      <h2 className="mt-10 text-2xl font-semibold tracking-tight">Our principles</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 not-prose">
        {[
          { icon: ShieldCheck, t: "Safe by default", b: "Free escrow, free buyer protection, on every order." },
          { icon: Heart, t: "Creator-first", b: "Lower fees, faster payouts, real storefronts." },
          { icon: Lock, t: "Honest reviews", b: "Verified purchase only. No paid placements masquerading as 'top picks'." },
          { icon: Globe, t: "Global by design", b: "Built for sellers and buyers everywhere — not just one country." },
        ].map(({ icon: Icon, t, b }) => (
          <div key={t} className="card p-5">
            <Icon className="h-5 w-5 text-brand" />
            <h3 className="mt-2 text-base font-semibold text-zinc-900">{t}</h3>
            <p className="mt-1 text-sm text-zinc-600">{b}</p>
          </div>
        ))}
      </div>

      <p className="mt-12 text-zinc-700">
        We&rsquo;re shipping fast and listening hard. If you spot something we can do better,{" "}
        <Link className="text-brand-dark underline" href="/contact/">tell us</Link>. We read everything.
      </p>
    </article>
  );
}
