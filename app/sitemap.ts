import type { MetadataRoute } from "next";
import { products as sampleProducts } from "@/data/products";
import { categories } from "@/data/categories";
import { blogPosts } from "@/data/blog-posts";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const STATIC: { path: string; priority: number }[] = [
    { path: "/", priority: 1.0 },
    { path: "/browse/", priority: 0.9 },
    { path: "/blog/", priority: 0.7 },
    { path: "/sell/", priority: 0.9 },
    { path: "/waitlist/", priority: 0.8 },
    { path: "/about/", priority: 0.6 },
    { path: "/contact/", priority: 0.6 },
    { path: "/terms/", priority: 0.3 },
    { path: "/privacy/", priority: 0.3 },
    { path: "/refund-policy/", priority: 0.4 },
    { path: "/dmca/", priority: 0.3 },
  ];

  // Union of live DB products and sample seed products — both resolve on /p/[slug]/.
  // Dynamic import: the db client throws on import when DATABASE_URL is absent
  // (e.g. env-less builds), and sample slugs still cover every renderable page.
  const slugs = new Set<string>(sampleProducts.map((p) => p.slug));
  try {
    const { listProductSlugs } = await import("@/lib/products-source");
    for (const slug of await listProductSlugs()) slugs.add(slug);
  } catch {
    // DB unavailable — fall back to sample slugs only.
  }

  return [
    ...STATIC.map((s) => ({
      url: `${SITE_URL}${s.path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: s.priority,
    })),
    ...categories.map((c) => ({
      url: `${SITE_URL}/c/${c.slug}/`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...Array.from(slugs).map((slug) => ({
      url: `${SITE_URL}/p/${slug}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...blogPosts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}/`,
      lastModified: new Date(p.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
