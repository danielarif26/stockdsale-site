import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const STATIC: { path: string; priority: number }[] = [
    { path: "/", priority: 1.0 },
    { path: "/browse/", priority: 0.9 },
    { path: "/sell/", priority: 0.9 },
    { path: "/waitlist/", priority: 0.8 },
    { path: "/about/", priority: 0.6 },
    { path: "/contact/", priority: 0.6 },
    { path: "/terms/", priority: 0.3 },
    { path: "/privacy/", priority: 0.3 },
    { path: "/refund-policy/", priority: 0.4 },
    { path: "/dmca/", priority: 0.3 },
  ];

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
    ...products.map((p) => ({
      url: `${SITE_URL}/p/${p.slug}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
