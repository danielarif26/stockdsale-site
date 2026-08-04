/**
 * Unified product reads. Tries the DB first; falls back to the seed data
 * in `/data/products.ts` so SEO pages still render before any sellers exist.
 */
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db/client";
import { products as productsTable } from "@/db/schema";
import { products as sampleProducts, type Product as SampleProduct } from "@/data/products";

export type ListProduct = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  priceCents: number;
  compareAtCents?: number;
  seller: { name: string; handle: string };
  emoji: string;
  bg: string;
};

export type DetailProduct = ListProduct & {
  features: string[];
  description: string;
  faq: { q: string; a: string }[];
  source: "db" | "sample";
};

export type LiveProductSitemapRow = {
  slug: string;
  publishedAt: Date | null;
  updatedAt: Date;
};

function fromSample(p: SampleProduct): DetailProduct {
  return { ...p, source: "sample" };
}

const FALLBACK_BG = "from-zinc-100 to-zinc-50";
const FALLBACK_EMOJI = "🛍️";

function fromRow(r: typeof productsTable.$inferSelect): DetailProduct {
  return {
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle ?? "",
    category: "ai-prompts", // TODO: join categories table once seeded
    priceCents: Number(r.priceCents),
    compareAtCents: r.compareAtCents ? Number(r.compareAtCents) : undefined,
    seller: { name: "Stockd Verified", handle: "stockd" },
    emoji: FALLBACK_EMOJI,
    bg: FALLBACK_BG,
    features: r.tags.slice(0, 6),
    description: r.descriptionMd,
    faq: Array.isArray(r.faq) ? (r.faq as { q: string; a: string }[]) : [],
    source: "db",
  };
}

export async function listLiveProducts(limit = 24): Promise<ListProduct[]> {
  try {
    const rows = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.status, "live"))
      .orderBy(desc(productsTable.publishedAt))
      .limit(limit);
    if (rows.length > 0) return rows.map(fromRow);
  } catch {
    // DB not configured yet — show sample data
  }
  return sampleProducts.slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<DetailProduct | null> {
  try {
    const rows = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.slug, slug), eq(productsTable.status, "live")))
      .limit(1);
    if (rows.length > 0) return fromRow(rows[0]!);
  } catch {}
  const sample = sampleProducts.find((p) => p.slug === slug);
  return sample ? fromSample(sample) : null;
}

export async function listProductSlugs(): Promise<string[]> {
  // Used by static-shaped pages (we no longer rely on this for export, but it's still useful)
  try {
    const rows = await db.select({ slug: productsTable.slug }).from(productsTable).where(eq(productsTable.status, "live"));
    if (rows.length > 0) return rows.map((r) => r.slug);
  } catch {}
  return sampleProducts.map((p) => p.slug);
}

/**
 * Live DB products for sitemap generation. Errors intentionally propagate so
 * app/sitemap.ts can fall back to committed manifest data without inventing a date.
 */
export async function listLiveProductSitemapRows(): Promise<LiveProductSitemapRow[]> {
  return db
    .select({
      slug: productsTable.slug,
      publishedAt: productsTable.publishedAt,
      updatedAt: productsTable.updatedAt,
    })
    .from(productsTable)
    .where(eq(productsTable.status, "live"));
}
