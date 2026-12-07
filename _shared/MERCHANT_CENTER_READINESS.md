# Google Merchant Center Readiness — Stockd

**Date:** 2026-06-30
**Site:** stockdsale.com — marketplace for **digital goods** (downloads / digital access).

---

## 1. Eligibility — can these products go in Merchant Center?

**Partially. Proceed with caution.**

- Google Merchant Center **does allow digital/downloadable products** (e.g. ebooks, templates, software) as standard free/paid listings.
- **Blockers in the current build that must be fixed first:**
  1. **No product images.** Products render an emoji on a CSS gradient — there is no real `image` URL. Merchant Center **requires** a real product image per item. Until real images exist, items are NOT eligible.
  2. **Marketplace model.** Listings are created by third-party sellers. Each seller's product must have accurate, owned content and meet Google's policies. A multi-seller feed needs governance (see §5).
  3. **Verified pricing/availability.** Feed price and availability must match the landing page exactly. Now that fake `compareAtCents` discounts and fake ratings have been removed, the page reflects real values — keep the feed in sync.

**Recommendation:** do not submit a feed until real product images are added and at least the policy pages below are live. Structured data (`Product` + `Offer`) is already correct on product pages and supports free listings once images exist.

---

## 2. Required product feed fields (digital goods)

| Field | Source in app | Status |
|-------|---------------|--------|
| `id` | product slug | ✅ available |
| `title` | `product.title` | ✅ |
| `description` | `product.description` | ✅ |
| `link` | `/p/[slug]/` | ✅ canonical exists |
| `image_link` | — | ❌ **MISSING — blocker** |
| `price` | `priceCents` → USD | ✅ real |
| `availability` | digital → `in_stock` | ✅ |
| `condition` | `new` | ✅ (set in feed) |
| `brand` | seller name | ✅ |
| `identifier_exists` | set `no` (no GTIN/MPN for digital) | ⚠️ set in feed |
| `google_product_category` | map per Stockd category | ⚠️ map manually |

---

## 3. Required policy pages (Google checks these)

| Page | Route | Status |
|------|-------|--------|
| Refund / return policy | `/refund-policy/` | ✅ exists |
| Terms of Service | `/terms/` | ✅ exists |
| Privacy policy | `/privacy/` | ✅ exists |
| Contact / business info | `/contact/` | ✅ exists |
| Secure checkout (HTTPS) | site-wide | ✅ HTTPS |

Merchant Center also expects clear delivery information for digital goods (how/when the buyer receives access). This is now stated on each product page ("Delivery method: digital download").

---

## 4. Image requirements (when images are added)

- One real image per product, minimum 100×100 px (250×250 recommended for non-apparel).
- No promotional text/watermarks/borders baked into the image.
- Accurate to the product (a real screenshot/cover, not a generic emoji or stock graphic).
- Hosted on a crawlable HTTPS URL; stable (do not change the URL per request).
- Add the same URL to `Product.image` in the JSON-LD on the product page.

---

## 5. Manual setup tasks (require your approval — do NOT auto-connect)

1. Add a real `image` field to the product schema (DB column + UI + JSON-LD `image`).
2. Create a Google Merchant Center account for stockdsale.com and verify + claim the domain.
3. Decide feed method: scheduled fetch of a generated feed file, or Content API.
4. Build a feed generator that emits ONLY `status = "live"` products with real images and prices that match the page.
5. Map each Stockd category to a `google_product_category`.
6. For the multi-seller model: enforce that sellers own their content and images; add a takedown path (DMCA page exists).
7. Submit feed; resolve disapprovals in Merchant Center.

> Per project rules: do not connect Merchant Center, payments, or analytics without explicit approval.

---

## 6. Policy reminders (already enforced in code)

- No fake reviews, ratings, purchase counts, discounts, scarcity, or availability.
- `AggregateRating` is emitted only when a real review count exists (currently none → not emitted).
- Discount display only when a real `compareAtCents` is set (fake seed values removed).
