# SEO E-commerce Gaps — Stockd

**Date:** 2026-06-30
Status legend: ✅ fixed this pass · ⚠️ partial · ❌ open gap

---

## Trust pages

| Item | Status | Note |
|------|--------|------|
| About | ✅ | `/about/` exists with metadata |
| Contact / support | ✅ | `/contact/` exists; product pages now link to support + `support@stockdsale.com` |
| Refund policy | ✅ | `/refund-policy/` exists, linked from product pages |
| Buyer protection explainer | ✅ | On product page + refund policy |
| Dedicated `/support/` or help center | ❌ | Only `/contact/`. A help/FAQ hub would help support-intent queries |
| Seller trust / verification info public page | ⚠️ | Seller verification exists in dashboard; no public-facing trust page |

## Product information

| Item | Status | Note |
|------|--------|------|
| Clear description | ✅ | `description` rendered |
| Who it's for | ✅ | Added to product page |
| What's included | ⚠️ | Shown via `features[]`; not a structured per-product field |
| Delivery method | ✅ | Added (digital download) |
| Compatibility | ⚠️ | Generic block added; **no per-product compatibility field** — sellers should fill this |
| Licence information | ⚠️ | Generic platform licence stated; **no per-product licence field/terms** |
| Refund information | ✅ | Added + linked |
| Support information | ✅ | Added + linked |
| Related products | ✅ | Already present (same category) |
| Fake ratings/reviews | ✅ | Removed from seed; UI + schema hide when count = 0 |
| Fake discounts (`compareAtCents`) | ✅ | Removed from seed; badge hides without real compare-at |

## Images

| Item | Status | Note |
|------|--------|------|
| Real product images | ❌ | **Major gap.** Products use emoji + CSS gradient. No `image` in `Product` schema. Blocks Merchant Center and rich results. Add DB image field + upload + JSON-LD `image` |
| OpenGraph image per product | ❌ | OG uses no image; add once real images exist |
| Category hero images | ⚠️ | Emoji only; acceptable but images would strengthen |

## Legal pages

| Item | Status | Note |
|------|--------|------|
| Terms | ✅ | `/terms/` |
| Privacy | ✅ | `/privacy/` |
| Refund | ✅ | `/refund-policy/` |
| DMCA / IP | ✅ | `/dmca/` |
| Cookie/consent notice | ❌ | Verify a cookie/consent mechanism exists if analytics/cookies are used |
| Seller agreement (public) | ⚠️ | Referenced in `/sell/`; confirm full terms are accessible |

## Technical SEO

| Item | Status | Note |
|------|--------|------|
| Unique title/description — static pages | ✅ | about/contact/terms/privacy/refund/dmca/sell/browse have metadata |
| Homepage canonical + unique meta | ✅ | Added `metadata` with `canonical: "/"` (absolute title) |
| Category metadata | ✅ | `metaTitle`/`metaDesc`; softened false "verified reviews" claim |
| Product metadata + canonical | ✅ | `generateMetadata` with canonical |
| `Product` + `Offer` schema | ✅ | Real fields only; `category` added; rating gated to real data |
| BreadcrumbList schema | ✅ | Product + category pages |
| `Product.image` in schema | ❌ | Add when real images exist |
| robots.txt | ✅ | Removed deprecated `host`; disallow api/dashboard/orders/auth/checkout |
| noindex private routes | ✅ | dashboard, orders, sign-in, sign-up, checkout layouts set `noindex` |
| sitemap.xml | ✅ | Public product + category + static only; no private routes |
| DB products in sitemap | ⚠️ | Sitemap uses seed `products`; once sellers publish, generate sitemap from `status = "live"` DB rows |
| llms.txt | ✅ | Added with truthful categories + URLs |
| Hreflang | n/a | Single-language (English) site |
| Pagination on `/browse/` | ⚠️ | Verify crawlable pagination if catalog grows |
| Real reviews feature | ❌ | `reviews` table exists but no aggregation writes `ratingAvg`/`ratingCount`. Build verified-purchase reviews before showing any rating or `AggregateRating` |

---

## Priority order

1. **Real product images** (unblocks Merchant Center, rich results, OG). ❌
2. **Per-product licence + compatibility fields** (seller-entered). ⚠️
3. **Verified-purchase reviews pipeline** before any rating UI returns. ❌
4. **DB-driven sitemap** once live sellers exist. ⚠️
5. Help center / cookie notice. ❌
