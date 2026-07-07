# SEO Audit — stockdsale-site (stockdsale.com)
**Audit date:** 2026-06-30  
**Framework:** Next.js 14 App Router · Drizzle/Neon · BetterAuth · Tailwind  
**Domain:** stockdsale.com  
**Deployment:** Vercel + Cloudflare Pages  
**Status:** v0.2 in progress — marketplace functionality still being built

---

## Project Classification

**Type:** Digital goods marketplace — AI prompts, Notion templates, Figma kits, courses, SaaS deals  
**Audience:** (Buyers) Founders, creators, students, and teams seeking digital tools; (Sellers) creators and indie makers monetizing digital products  
**Search intent:** Transactional + Navigational  
**Priority:** MEDIUM (hold full SEO investment until real products + reviews in DB)

---

## Technical SEO Inventory

| Signal | Status | Details |
|--------|--------|---------|
| `sitemap.ts` | ✅ | Static + category + product pages |
| `robots.ts` | ✅ | Allows all; includes sitemap URL |
| `metadataBase` | ✅ | Pulls from `SITE_URL` env var |
| `lang` attribute | ✅ | `lang="en"` in layout |
| Canonical URLs | ✅ | `trailingSlash: true` enforced; `metadataBase` set |
| OG / Twitter cards | ✅ | Global in layout + per-page on products |
| JSON-LD structured data | ⚠️ | Product/Offer/AggregateRating on product pages — **CRITICAL RISK: fake data** |
| Server-side rendering | ✅ | Next.js SSR |
| HTTPS / HSTS | ✅ | HSTS header in `next.config.mjs` |
| `trailingSlash` | ✅ | Enabled — consistent URL format |
| `poweredByHeader` | ✅ | Removed (`poweredByHeader: false`) |
| Blog / content hub | ❌ | Missing |
| Search indexing | ❌ | No search engine (Algolia/Meilisearch) |
| Seller storefront pages | ❌ | `/s/[handle]/` route linked but does not exist |

---

## Page Inventory

### Indexed pages (in sitemap, crawlable)

| URL | Priority | Metadata | JSON-LD | Condition |
|-----|----------|---------|---------|-----------|
| `/` | 1.0 | ✅ global | ✅ WebSite | Solid |
| `/browse/` | 0.9 | ✅ | ❌ | Add CollectionPage schema |
| `/sell/` | 0.9 | ✅ | ❌ | Add WebPage or HowTo schema |
| `/about/` | 0.6 | ✅ | ❌ | Add Organization schema |
| `/contact/` | 0.6 | ✅ | ❌ | |
| `/c/[slug]/` | 0.8 | ✅ per-category | ❌ | Add ItemList schema |
| `/p/[slug]/` | 0.7 | ✅ per-product | ✅ Product+Offer+AggregateRating | **CRITICAL: fake ratings** |
| `/waitlist/` | 0.8 | ✅ | ❌ | |
| `/terms/` | 0.3 | ✅ | ❌ | Low priority, acceptable |
| `/privacy/` | 0.3 | ✅ | ❌ | Low priority, acceptable |
| `/refund-policy/` | 0.4 | ✅ | ❌ | |
| `/dmca/` | 0.3 | ✅ | ❌ | |

### Pages NOT in sitemap but not noindexed (fix required)

| URL | Action |
|-----|--------|
| `/dashboard/` | Add `robots: { index: false }` to dashboard layout |
| `/dashboard/seller/` | Same |
| `/dashboard/admin/` | Same |
| `/dashboard/orders/` | Same |
| `/dashboard/seller/products/` | Same |
| `/dashboard/seller/verification/` | Same |
| `/dashboard/seller/payouts/` | Same |
| `/dashboard/admin/settings/` | Same |
| `/dashboard/admin/crypto-wallets/` | Same |
| `/dashboard/admin/products/` | Same |
| `/dashboard/admin/contacts/` | Same |
| `/dashboard/disputes/[id]/` | Same |
| `/sign-in/` | Add noindex |
| `/sign-up/` | Add noindex |
| `/orders/[id]/` | Add noindex — user-specific order page |
| `/p/[slug]/checkout/` | Add noindex — checkout flow |

---

## Critical Risk: Fake Structured Data

**This is the single most important issue in this audit.**

`data/products.ts` contains 12 hardcoded sample products, each with:
```typescript
rating: 4.8,
ratingCount: 213,
seller: { name: "Indie Tools Co.", handle: "indietools" }
```

These are **fictitious** values used during development. The Product JSON-LD in `app/p/[slug]/page.tsx` emits:
```json
{
  "@type": "AggregateRating",
  "ratingValue": 4.8,
  "reviewCount": 213
}
```

Google's structured data guidelines classify this as **misleading markup**. Penalties include:
- Removal from rich results (no stars in SERPs)
- Manual action against the domain
- Potential full demotion for repeated violations

**Fix before any public launch:**
1. Remove `aggregateRating` from Product JSON-LD
2. Remove star rating display from product cards and detail pages
3. Do not re-add until ≥1 real verified-purchase review per product exists

---

## Structured Data Assessment

### Present

| Page | Schema type | Quality |
|------|-------------|---------|
| Homepage | `WebSite` | ✅ |
| `/p/[slug]/` | `Product` + `Offer` + `AggregateRating` + `FAQPage` + `BreadcrumbList` | ⚠️ AggregateRating must be removed |
| `/c/[slug]/` | `BreadcrumbList` | ✅ |

### Missing (add after DB is live)

| Page | Schema to add |
|------|---------------|
| `/browse/` | `ItemList` with top categories |
| `/sell/` | `WebPage` or `HowTo` (seller guide) |
| `/about/` | `Organization` with `founder`, `foundingDate`, `contactPoint` |
| `/c/[slug]/` | `ItemList` of products in category |
| Homepage | `Organization` alongside `WebSite` |

---

## Keyword Clusters

### Primary (transactional, high intent)

| Cluster | Example queries | Target pages |
|---------|----------------|--------------|
| Digital marketplace | "buy digital products online", "digital goods marketplace" | Homepage, `/browse/` |
| AI prompts | "buy AI prompts", "best ChatGPT prompts", "GPT prompt packs" | `/c/ai-prompts/` |
| Notion templates | "Notion templates download", "best Notion templates 2026" | `/c/notion-templates/` |
| Figma kits | "Figma UI kit download", "buy Figma design kit" | `/c/design-kits/` |
| Digital courses | "buy online courses", "digital courses marketplace" | `/c/courses/` |

### Secondary (informational, blog-suitable)

| Cluster | Target content |
|---------|---------------|
| Sell digital products | "how to sell digital products online", "best platforms to sell digital goods" | `/sell/` + blog |
| Digital product reviews | "best Notion templates review", "top AI prompt packs" | Blog + product pages |
| Creator tools | "tools for digital creators", "how to make passive income selling templates" | Blog |

---

## Content Gaps

| Missing page | Why needed | Priority |
|-------------|------------|----------|
| Blog / content hub | Long-tail traffic, builds domain authority, educates buyers + sellers | HIGH (post-launch) |
| `/sell/guide` | "How to sell digital products" — captures informational sellers | MEDIUM |
| Seller profile pages `/s/[handle]/` | Route linked in nav but does not exist — 404s waste crawl budget | HIGH (build or remove links) |
| About page expansion | Currently ≤5 lines? Add founder story, mission, trust signals | MEDIUM |

---

## Technical Issues

| Issue | Severity | Fix |
|-------|----------|-----|
| Fake `AggregateRating` in Product schema | CRITICAL | Remove until real reviews exist |
| `/dashboard/*` and auth pages not noindexed | HIGH | Add noindex to layouts |
| `/p/[slug]/checkout/` not noindexed | HIGH | Add noindex |
| `orders/[id]/` not noindexed | HIGH | Add noindex |
| Dead links to `/s/[handle]/` | HIGH | Remove from nav/footer or build the route |
| No blog | HIGH (post-launch) | Build content hub |
| `host` field in `robots.ts` | LOW | Remove (deprecated, Yandex-only) |
| No `Organization` schema | MEDIUM | Add to layout or about page |
| No `llm.txt` | LOW | Add after launch |

---

## Pre-Launch SEO Checklist

Do not launch publicly until:

- [ ] Fake `AggregateRating` removed from schema AND product UI
- [ ] All auth/dashboard pages have `robots: { index: false }`
- [ ] `/p/[slug]/checkout/` and `/orders/[id]/` noindexed
- [ ] Dead `/s/[handle]/` links removed from nav and footer
- [ ] Real products in DB (even 5–10 real seller products)
- [ ] `host` field removed from `robots.ts`
- [ ] GSC property verified for stockdsale.com
- [ ] At least one OG image set

---

## Post-Launch SEO Roadmap (once DB + real products live)

1. Switch `sitemap.ts` from static array to DB query — include all live approved products
2. Add `AggregateRating` back once real reviews collected (≥5 per product)
3. Build blog with 5 cornerstone posts
4. Implement Algolia or Meilisearch for browse — structured faceting helps search crawlability
5. Add seller profile pages with `Person` schema
6. Add `ItemList` schema to category pages with real products
7. Build backlink strategy: guest posts on creator economy blogs, Product Hunt launch, AppSumo-style affiliate
