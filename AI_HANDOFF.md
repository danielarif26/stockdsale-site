# AI Work Handoff

> Reusable handoff log. The AI ending a session fills this in so the next AI (Claude or Codex) resumes without losing context. Keep it current — overwrite stale entries, this is live state not history.

## Project

* Name: stockdsale-site (stockdsale)
* Local path: /Users/smarifuzzaman/openrouter/stockdsale-site
* Current branch: main
* Last updated: 2026-07-27 — Codex

## Task

* Goal: Apply four scoped SEO metadata fixes for product/category Twitter cards, route-level OG images, `/orders/` robots metadata, and dead fake-rating fields.
* User requirements: Reuse existing route data helpers and 404 UI; keep trailing-slash canonicals; run typecheck, lint, build, rating grep, file listing, status, and diff-stat verification.
* Constraints: No deployment/commit; no DB/schema, payment, auth, sitemap, robots, canonical, pricing, or dependency changes. Do not touch `components/header.tsx`, `lib/session.ts`, or `app/layout.tsx`.

## Current status

* What has been completed: Product/category metadata share title/description constants across Open Graph and Twitter. Product/category OG image routes use existing helpers and branded fallbacks. The orders segment now has a not-found file reusing the global 404 UI. Fake sample rating fields and the DB-row mappings were removed.
* What remains: Change 3 needs the bare `/orders/` route conflict resolved before it can be considered verified. Deploy only when the user explicitly authorizes it.
* Current blocker: Another workspace process repeatedly deleted `app/orders/page.tsx`, then created commit `e656a0a` containing the SEO changes plus its header changes. Without the page, Next 14 does not register the segment not-found file for bare `/orders/`. Do not rewrite that commit without user approval.

## Files changed

* `app/p/[slug]/page.tsx` — add per-product Twitter metadata from shared title/description constants.
* `app/c/[slug]/page.tsx` — add per-category Twitter metadata from shared title/description constants.
* `app/p/[slug]/opengraph-image.tsx` — add branded product OG image using `getProductBySlug`, with a safe generic fallback.
* `app/c/[slug]/opengraph-image.tsx` — add branded category OG image using `getCategory`, with a safe generic fallback.
* `app/orders/not-found.tsx` — reuse the global 404 UI.
* `data/products.ts` — remove fake `rating`/`ratingCount` type fields and sample values.
* `lib/products-source.ts` — remove fake rating fields from `ListProduct` and `fromRow()`.
* `AI_HANDOFF.md` — record task state and verification.
* Unrelated existing/concurrent dirty files observed and preserved: `app/blog/[slug]/page.tsx`, `data/blog-posts.ts`, and `tsconfig.tsbuildinfo`. Header changes were committed by the concurrent process in `e656a0a`.

## Commands run

* Command: `npm run typecheck`
* Result: Exit 0.
* Command: `npm run lint`
* Result: Exit 0; one unrelated existing `@next/next/no-img-element` warning at `app/page.tsx:93`.
* Command: `npm run build`
* Result: Current worktree exits 0 with 55 static pages; product/category OG routes appear, but bare `/orders` does not. A prior guarded build with `app/orders/page.tsx` generated 56 pages and one robots tag, then another process removed that page.
* Command: Extract robots tags from `.next/server/app/orders.html`
* Result: Exactly one tag while the contested page existed: `<meta name="robots" content="noindex, nofollow"/>`.

## Important decisions

* Decision: Stop rewriting `app/orders/page.tsx` after another workspace process deleted it repeatedly.
* Reason: Next 14 does not register `app/orders/not-found.tsx` for bare `/orders/` without a page, but continuing to overwrite an actively contested file risks clobbering concurrent work.
* Alternatives tested: Calling `notFound()` preserved an HTTP 404 but emitted two robots tags. Directly rendering the reused 404 UI emitted one tag, but the concurrent process removed that route file after verification.

## Tests and verification

* Tests run: TypeScript, Next lint, production build, robots artifact inspection, repo rating grep, file existence, git status, git diff checks.
* Passing: TypeScript; production build; scoped diff check; OG route generation. Lint exits 0 with one unrelated warning.
* Failing: Current worktree cannot pass the one-robots-tag verification because the contested orders page was removed after the guarded successful build.
* Not run and why: No test script exists in `package.json`.

## Security

* Secrets accessed: No
* Secret values must never be recorded here.
* Environment variable names involved: None.

## Recommended next step

* Exact next action: Ask the user how to handle unexpected commit `e656a0a`, then choose whether `/orders/` should preserve HTTP 404 with duplicate tags or render the reused 404 UI with one robots tag and rerun the full verification suite.

## Instructions for the next AI

1. Read CLAUDE.md, AGENTS.md, README.md, and this AI_HANDOFF.md.
2. Run `git status` and `git diff` before editing.
3. Continue only the stated task.
4. Do not repeat completed work.
5. Update this file before finishing.
6. Do not replace the existing CLAUDE.md. Follow its rules; AGENTS.md mirrors them for non-Claude AIs.
7. Stay inside this project folder. Do not touch sibling projects under /Users/smarifuzzaman/openrouter.
8. Never read, print, upload, or commit secret values from .env files. This project handles payments (Stripe/PayPal/Binance Pay) and a database — DB migrations, deploys, billing, and auth changes need explicit user approval.

## Sitemap rebuild update — 2026-08-04

* Rebuilt `app/sitemap.ts` around a statically imported, content-hash `scripts/seo/lastmod.json`; removed all priority/changefreq fields and all request/build-time dates.
* Added `scripts/seo/lastmod.mjs`, `validate-sitemap.mjs`, and usage README plus three npm scripts.
* Corrected new-entry seeding: explicit record date, then `git log -1 --format=%cs` for the hashed source file, then today. Real reseed provenance was 7 explicit / 31 Git / 0 today; the 38 entries span 10 date buckets.
* Live DB products are selected only with `status = "live"`; dates use `publishedAt`, then `updatedAt`. DB failures retain committed manifest entries and never invent a timestamp.
* Actual current source counts are 11 static pages, 8 categories, 7 blog posts, and 12 sample products = 38 deterministic URLs. The request's assumed 10/9 counts do not match current files.
* `getProductBySlug()` calls `notFound()` through the product page when neither a live DB row nor sample record resolves. `/browse/` has no faceted/query URL generation.
* `products.updatedAt` has only `defaultNow()` and no automatic update hook. Current product updates change approval/rejection status (approval also sets `publishedAt`) without changing `updatedAt`; no view/price/stock update path was found.
* Verification: lastmod update/check, TypeScript, Next build, lint, built-sitemap validation, byte stability, one-record hash/date change, and new-record auto-discovery passed. `npm run pages:build` failed because `npx` could not resolve `registry.npmjs.org`; live validator fetch also failed because sandbox network access was unavailable. No deploy was attempted.
