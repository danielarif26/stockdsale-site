import type { MetadataRoute } from "next";
import lastmodManifest from "@/scripts/seo/lastmod.json";

const CANONICAL_ORIGIN = "https://stockdsale.com";

// Defense in depth: these routes are excluded even if a future manifest entry
// is added accidentally. Six matching route files also declare robots index:false;
// scripts/seo/lastmod.mjs discovers those files and checks the manifest against them.
function isExplicitlyExcluded(pathname: string): boolean {
  return (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/orders/") ||
    pathname === "/order/delivered/" ||
    pathname.startsWith("/sign-in/") ||
    pathname.startsWith("/sign-up/") ||
    /^\/p\/[^/]+\/checkout\/$/.test(pathname)
  );
}

function sitemapEntry(pathname: string, lastModified?: string): MetadataRoute.Sitemap[number] {
  return {
    url: `${CANONICAL_ORIGIN}${pathname}`,
    ...(lastModified ? { lastModified } : {}),
  };
}

function dateOnly(value: Date | null | undefined): string | undefined {
  if (!value) return undefined;
  const iso = value.toISOString();
  return /^\d{4}-\d{2}-\d{2}T/.test(iso) ? iso.slice(0, 10) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  const manifestEntries = lastmodManifest.entries as Record<string, { hash: string; lastmod: string }>;

  // Static pages, categories, posts, and sample products come only from the
  // committed content-hash manifest. This keeps URL discovery and dates coupled.
  for (const [pathname, manifestEntry] of Object.entries(manifestEntries)) {
    if (!isExplicitlyExcluded(pathname)) entries.set(pathname, sitemapEntry(pathname, manifestEntry.lastmod));
  }

  try {
    const { listLiveProductSitemapRows } = await import("@/lib/products-source");
    for (const product of await listLiveProductSitemapRows()) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) continue;
      const pathname = `/p/${product.slug}/`;
      if (isExplicitlyExcluded(pathname)) continue;

      // A live DB row wins over a same-slug sample record. If both DB dates are
      // unavailable, retain the manifest date only when that sample path exists.
      const lastModified =
        dateOnly(product.publishedAt) ?? dateOnly(product.updatedAt) ?? manifestEntries[pathname]?.lastmod;
      entries.set(pathname, sitemapEntry(pathname, lastModified));
    }
  } catch {
    // Edge/build without DB access: committed manifest remains authoritative.
    // Never substitute request/build time for an unknown content date.
  }

  return [...entries.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, entry]) => entry);
}
