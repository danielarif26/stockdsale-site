import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/data/blog-posts";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog — buying digital goods, safely",
  description:
    "Guides on buying digital products with confidence: escrow protection, crypto payments, Notion templates, SaaS lifetime deals, prompt packs, and Figma kits.",
  alternates: { canonical: "/blog/" },
};

export default function BlogIndexPage() {
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog/` },
    ],
  };

  return (
    <div className="cinema-root scanlines">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <div className="container-x py-20 sm:py-28">
        <p className="cinema-eyebrow">The stockroom notes</p>
        <h1 className="mega mt-3 max-w-3xl text-4xl text-white sm:text-7xl">
          Buy digital, <span className="text-acid">smarter</span>.
        </h1>
        <p className="mt-5 max-w-xl text-zinc-400">
          Field guides for buying digital goods with confidence — escrow, crypto checkout, and how to
          judge templates, kits, deals and prompt packs before you pay.
        </p>

        <ul className="mt-14 grid gap-5 md:grid-cols-2">
          {blogPosts.map((post) => (
            <li key={post.slug}>
              <article className="neon-card h-full rounded-2xl p-6">
                <time dateTime={post.date} className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                  {new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </time>
                <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight text-white">
                  <Link href={`/blog/${post.slug}/`} className="hover:text-acid-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-acid">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">{post.description}</p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.15em]">
                  <Link href={post.category.href} className="text-acid hover:text-acid-soft">
                    {post.category.label} →
                  </Link>
                </p>
              </article>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-sm text-zinc-500">
          Subscribe via <a href="/blog/rss.xml" className="text-acid hover:underline">RSS</a>.
        </p>
      </div>
    </div>
  );
}
