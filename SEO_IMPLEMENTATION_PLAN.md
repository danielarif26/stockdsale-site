# SEO Implementation Plan — stockdsale-site (stockdsale.com)
**Date:** 2026-06-30  
**Priority:** MEDIUM — implement critical fixes now; full SEO after v0.2 DB launch  
**Do not modify website code, deployment settings, or GSC yet**

---

## Phase 0 — Critical Fixes (Do Before Any Indexing)

### Step 1: Remove fake AggregateRating (CRITICAL)

**File:** `app/p/[slug]/page.tsx`

Remove the `aggregateRating` block from Product JSON-LD:
```typescript
// DELETE this entire block from the Product schema object:
aggregateRating:
  p.ratingCount > 0
    ? {
        "@type": "AggregateRating",
        ratingValue: p.rating,
        reviewCount: p.ratingCount,
        bestRating: 5,
        worstRating: 1,
      }
    : undefined,
```

Also remove visible star rating display from:
- Product cards on `/browse/` and `/c/[slug]/`
- Product detail page hero section
- Any `ratingCount` display

**When to re-add:** Only after a real reviews table exists in DB and at least 5 verified-purchase reviews collected per product.

---

### Step 2: Noindex all auth + dashboard pages

Add `export const metadata: Metadata = { robots: { index: false, follow: false } }` to:

```
app/dashboard/layout.tsx          ← covers all /dashboard/* routes
app/sign-in/page.tsx
app/sign-up/page.tsx
app/p/[slug]/checkout/page.tsx
app/orders/[id]/page.tsx
```

For `app/dashboard/layout.tsx`, the noindex will cascade to all nested routes automatically.

---

### Step 3: Fix dead seller storefront links

**File:** Check `components/header.tsx` and `components/footer.tsx` for links to `/s/[handle]/`

Two options:
1. Remove links entirely until route is built
2. Replace with `/browse/` or `/sell/` temporarily

---

### Step 4: Fix robots.ts

**File:** `app/robots.ts`

Remove `host` field (deprecated Yandex directive):
```typescript
// REMOVE:
host: SITE_URL,
```

Add disallow rules for auth and dashboard:
```typescript
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard/",
          "/sign-in/",
          "/sign-up/",
          "/orders/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

---

## Phase 1 — Structural Improvements (After v0.2 DB Launch)

### Step 5: Dynamic sitemap from database

Replace static product/category arrays with DB queries:
```typescript
// app/sitemap.ts
import { db } from "@/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.query.products.findMany({
    where: (p, { eq }) => eq(p.status, "approved"),
    columns: { slug: true, updatedAt: true },
  });
  const categories = await db.query.categories.findMany({
    columns: { slug: true },
  });
  // ... build sitemap
}
```

---

### Step 6: Add Organization schema to about page

**File:** `app/about/page.tsx`

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Stockd",
  "url": "https://stockdsale.com",
  "description": "Trusted marketplace for digital goods — AI prompts, templates, design kits, courses, code packs, and SaaS deals.",
  "contactPoint": {
    "@type": "ContactPoint",
    "email": "support@stockdsale.com",
    "contactType": "customer service"
  }
}
```

---

### Step 7: Add ItemList schema to category pages

**File:** `app/c/[slug]/page.tsx`

```json
{
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "[Category Name] — Stockd",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "url": "https://stockdsale.com/p/[product-slug]/"
    }
  ]
}
```

---

### Step 8: Build blog / content hub

**Create:** `app/blog/` route with MDX or DB-backed posts

First 5 posts (priority order):
1. **"Best Notion Templates for Founders in 2026"** — targets `/c/notion-templates/` transactional cluster
2. **"How to Sell Digital Products Online — A Creator's Guide"** — targets `/sell/` funnel
3. **"Top AI Prompt Packs for Developers"** — targets `/c/ai-prompts/`
4. **"Figma UI Kits vs Design Systems — What Creators Actually Buy"** — category authority
5. **"What to Look for in a Digital Goods Marketplace"** — trust-building, brand query capture

Each post should link to 2–3 relevant category pages.

---

### Step 9: Add `llm.txt`

**Path:** `public/llm.txt`

```
# Stockd (stockdsale.com)

Stockd is a digital goods marketplace for AI prompts, Notion templates, Figma kits,
online courses, code packs, and SaaS deals.

## What Stockd sells

- AI Prompts & Agent Workflows: GPT prompt packs, Claude agent systems, automation kits
- Notion Templates: founder OS, second brain, CRM, project management
- Design Kits: Figma UI components, brand identity packs
- Online Courses: AI, coding, design, business
- SaaS Deals: lifetime deals and startup tools
- Code Packs: scripts, snippets, developer tools

## Buyer protections

Every purchase includes buyer protection. Disputed transactions are reviewed
by Stockd support. Refund policy available at stockdsale.com/refund-policy

## For sellers

Creators apply to sell. Products are reviewed before going live.
Payouts via crypto (Binance Pay) or PayPal.
```

---

### Step 10: Re-enable AggregateRating (after real reviews)

**Trigger:** When a product has ≥5 verified-purchase reviews in the DB.

Re-add dynamically to Product schema:
```typescript
...(product.reviewCount >= 5
  ? {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.averageRating,
        reviewCount: product.reviewCount,
        bestRating: 5,
        worstRating: 1,
      },
    }
  : {}),
```

Never add fake, seeded, or admin-created ratings.

---

## Measurement Plan

| Checkpoint | When | Tool |
|-----------|------|------|
| Confirm no fake schema in production | Before public launch | Google Rich Results Test |
| Verify GSC property | Before launch | GSC |
| Submit sitemap | At launch | GSC |
| Check dashboard/auth pages not indexed | 2 weeks post-launch | GSC URL Inspection |
| Monitor Core Web Vitals | Monthly | GSC + Lighthouse |
| Track category page rankings | Monthly | GSC Performance + rank tracker |
