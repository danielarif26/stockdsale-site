import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost, type Block } from "@/data/blog-posts";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = getBlogPost(params.slug);
  if (!post) return { title: "Not found" };
  const title = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.description;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}/` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/blog/${post.slug}/`,
      publishedTime: post.date,
    },
  };
}

function renderBlock(block: Block, i: number) {
  switch (block.t) {
    case "h2":
      return (
        <h2 key={i} className="mega mt-12 text-2xl text-white sm:text-3xl">
          {block.text}
        </h2>
      );
    case "ul":
      return (
        <ul key={i} className="mt-5 space-y-3">
          {block.items.map((item, j) => (
            <li key={j} className="border-l-2 border-acid/40 pl-4 text-[15px] leading-relaxed text-zinc-300">
              {item}
            </li>
          ))}
        </ul>
      );
    default:
      return (
        <p key={i} className="mt-5 text-[15px] leading-relaxed text-zinc-300 sm:text-base">
          {block.text}
        </p>
      );
  }
}

export default function BlogPostPage({ params }: Props) {
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon` } },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}/`,
    image: `${SITE_URL}/cinema/hero-shelves.webp`,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog/` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}/` },
    ],
  };

  return (
    <div className="cinema-root scanlines">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleSchema, breadcrumbSchema]) }}
      />
      <article className="container-x py-20 sm:py-24">
        <nav aria-label="Breadcrumb" className="font-mono text-[12px] uppercase tracking-[0.15em] text-zinc-500">
          <Link href="/" className="hover:text-acid">Home</Link> /{" "}
          <Link href="/blog/" className="hover:text-acid">Blog</Link>
        </nav>

        <header className="mt-8 max-w-3xl">
          <time dateTime={post.date} className="cinema-eyebrow">
            {new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </time>
          <h1 className="mega mt-4 text-3xl text-white sm:text-5xl">{post.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-zinc-400">{post.description}</p>
        </header>

        <div className="mt-6 max-w-3xl">{post.blocks.map(renderBlock)}</div>

        <aside className="neon-card mt-14 max-w-3xl rounded-2xl p-6">
          <p className="cinema-eyebrow">Shop the shelf</p>
          <p className="mt-3 text-sm text-zinc-300">
            Every order on Stockd ships with instant delivery and free escrow buyer protection —
            card, crypto, or PayPal.
          </p>
          <Link href={post.category.href} className="btn-acid mt-4">
            {post.category.label} →
          </Link>
        </aside>

        <nav className="mt-12 max-w-3xl border-t border-white/10 pt-8" aria-label="More from the blog">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">More field guides</p>
          <ul className="mt-4 space-y-2">
            {blogPosts
              .filter((p) => p.slug !== post.slug)
              .slice(0, 3)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}/`} className="text-sm text-zinc-300 underline-offset-4 hover:text-acid hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </article>
    </div>
  );
}
