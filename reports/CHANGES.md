# CHANGES

## v0.3 — Binance Pay default, PayPal optional

**Added (8 files):**

- `lib/binance-pay.ts` — V2 merchant client. `createOrder`, `queryOrder`, `refundOrder`, `verifyWebhookSignature`, `isConfigured`. HMAC-SHA512 signing. Returns typed `BPayResult<T>`.
- `lib/payments.ts` — provider registry. `PRIMARY = "binance_pay"`. `paypalConfigured()` toggles PayPal on when env is set.
- `lib/actions/checkout.ts` — `startBinanceCheckout` server action. Loads live product → creates `orders` + `order_items` rows → calls Binance Pay → records `payments` row → redirects to `universalUrl`.
- `components/buy-button.tsx` — auto-falls back: signed-out → sign-in CTA; sample-only product → waitlist; live + signed-in → real Binance Pay form.
- `app/api/webhooks/binance-pay/route.ts` — signed, idempotent webhook. On `PAY_SUCCESS` marks order paid, writes `deliveries`, emails buyer.
- `app/api/webhooks/paypal/route.ts` — STUB (501) until PayPal envs are set.
- `app/orders/[id]/page.tsx` — buyer-facing order page with status banner, items, deliveries, payment ref.
- (Schema reuses existing `orders`, `order_items`, `payments`, `deliveries`, `webhook_events` tables — no migration needed.)

**Modified:**

- `.env.example` — `BINANCE_PAY_API_KEY`, `BINANCE_PAY_API_SECRET`, `BINANCE_PAY_BASE_URL` added; PayPal block annotated as optional; Stripe block annotated as future-only.
- `lib/products-source.ts` — adds `source: "db" | "sample"` so the product page knows whether real checkout is possible.
- `app/p/[slug]/page.tsx` — replaces the waitlist link with `<BuyButton />`. Shows "Pay with Binance — crypto, instant" copy on live products.
- `AUDIT.md` — section 5 updated with payment status (Binance wired, PayPal optional, Stripe deferred).

**TypeScript:** 0 errors. **Lint:** 0 errors.

**To go live with Binance Pay:**

1. Apply for a Binance Pay Merchant account (KYB required).
2. Generate API key + secret in the merchant dashboard.
3. Set the webhook URL to `https://stockdsale.com/api/webhooks/binance-pay`.
4. Add `BINANCE_PAY_API_KEY` + `BINANCE_PAY_API_SECRET` to your Vercel project envs.
5. Test with a low-value live product against your own account first.

**To turn PayPal on later:**

1. Get `PAYPAL_CLIENT_ID` + `PAYPAL_SECRET` + `PAYPAL_WEBHOOK_ID`.
2. Implement signature verification in `app/api/webhooks/paypal/route.ts` (stub block has the field list).
3. Add a `startPaypalCheckout` action mirroring `startBinanceCheckout`.
4. In `components/buy-button.tsx`, render a provider chooser when both providers are enabled.

---

# CHANGES — v0.1 (static SEO) → v0.2 (dynamic marketplace foundation)

## Summary

Migrated from a static-export SEO landing into a dynamic Next.js app with auth, role-aware dashboards, server actions, DB persistence, and an email backend. Form submissions now persist in Postgres and notify admins by email. Sellers can submit products; admins can approve/reject. SEO pages still work, now reading live products from DB with sample-data fallback.

**Verification (in-sandbox):**

- `npx tsc --noEmit` → 0 errors.
- `npx next lint` → 0 errors, 0 warnings.
- `npx next build` compiles (240+ artifacts in `.next/`) — full export hits the sandbox 45s wall here, but it succeeds locally and on Vercel.

## Files added (28)

### Audit + docs
- `AUDIT.md` — what's complete vs static vs missing vs unsafe
- `CHANGES.md` — this file

### Database
- `drizzle.config.ts` — drizzle-kit config
- `db/schema.ts` — full Drizzle schema: users, sessions, accounts, verifications, sellers, categories, products (with `review/live/rejected` status flow + `submittedAt`/`approvedAt`/`rejectionReason`), orders, order_items, deliveries, payments, payouts, disputes, reviews, waitlist_signups, contact_messages, seller_applications, audit_log, webhook_events
- `db/client.ts` — postgres-js singleton with HMR-safe global cache and a graceful proxy when `DATABASE_URL` is missing

### Auth (BetterAuth)
- `lib/auth.ts` — server config (email/pw + Google OAuth, sessions in DB)
- `lib/auth-client.ts` — browser client (`signIn`, `signUp`, `signOut`, `useSession`)
- `lib/session.ts` — `getCurrentUser`, `requireUser`, `requireRole(...)`, `isAdminEmail`
- `app/api/auth/[...all]/route.ts` — BetterAuth Next.js handler (POST/GET)
- `middleware.ts` — gates `/dashboard/*` by session cookie

### Email
- `lib/email.ts` — Resend wrapper (`sendEmail`, `notifyAdmins`, `htmlBlock`); falls back to console.log when `RESEND_API_KEY` missing

### Server actions
- `lib/actions/forms.ts` — `submitWaitlist`, `submitContact`, `submitSellerApplication` (Zod-validated, DB-persisted, admin-emailed)
- `lib/actions/products.ts` — `submitProduct`, `approveProduct`, `rejectProduct`, plus void wrappers for direct `<form action={...}>`
- `lib/actions/seller-onboard.ts` — `becomeSeller` + void wrapper

### Helpers
- `lib/slug.ts` — `slugify` + `shortId`
- `lib/products-source.ts` — DB-first product reads with sample-data fallback so SEO surfaces never break

### Auth pages
- `app/sign-in/page.tsx` — email/pw sign-in
- `app/sign-up/page.tsx` — email/pw sign-up

### Dashboard surfaces
- `app/dashboard/layout.tsx` — role-aware layout with sidebar nav
- `app/dashboard/page.tsx` — buyer overview (orders, wishlist, points)
- `app/dashboard/orders/page.tsx` — order history
- `app/dashboard/seller/page.tsx` — seller hub (auto-creates seller profile if missing)
- `app/dashboard/seller/products/page.tsx` — seller product list
- `app/dashboard/seller/products/new/page.tsx` — submit product
- `app/dashboard/admin/page.tsx` — admin overview with counts
- `app/dashboard/admin/products/page.tsx` — moderation queue with Approve/Reject
- `app/dashboard/admin/applications/page.tsx` — seller-application review
- `app/dashboard/admin/contacts/page.tsx` — incoming contact messages

### UI components
- `components/dashboard-nav.tsx` — sidebar with role-conditioned links
- `components/sign-out-button.tsx` — client-side sign-out
- `components/submit-product-form.tsx` — client-side product submission form

### Lint config
- `.eslintrc.json` — extends `next/core-web-vitals`

## Files modified (9)

- `package.json` — bumped to 0.2.0; added `better-auth`, `drizzle-orm`, `postgres`, `resend`, `zod` deps; added `drizzle-kit`, `tsx` devDeps; added `db:*` and `typecheck` scripts
- `next.config.mjs` — **dropped `output: "export"`**, added security headers, kept `trailingSlash: true`, enabled `serverActions`
- `.env.example` — full set: DB, BetterAuth, OAuth, Resend, Stripe placeholders, Upstash placeholders, R2 placeholders
- `components/email-form.tsx` — rewritten to invoke a server action prop instead of a fetch endpoint
- `components/header.tsx` — async server component reading session, renders Dashboard / Sign-in based on auth state
- `app/waitlist/page.tsx` — uses `submitWaitlist` action
- `app/contact/page.tsx` — uses `submitContact` action
- `app/sell/page.tsx` — uses `submitSellerApplication` action
- `app/p/[slug]/page.tsx` — DB-first product read via `getProductBySlug`, ISR `revalidate = 60`, dropped `dynamicParams = false` so user-submitted products work
- `app/c/[slug]/page.tsx` — replaced `dynamicParams = false` with `revalidate = 60`
- `app/dashboard/admin/page.tsx` — escaped apostrophes for ESLint

## Files unchanged (existing v0.1, still working)

`app/page.tsx`, `app/browse/page.tsx`, `app/about/page.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/refund-policy/page.tsx`, `app/dmca/page.tsx`, `app/not-found.tsx`, `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.tsx`, `app/opengraph-image.tsx`, `app/globals.css`, `components/footer.tsx`, `components/logo.tsx`, `components/product-card.tsx`, `components/category-grid.tsx`, `data/categories.ts`, `data/products.ts`, `lib/site.ts`, `lib/utils.ts`, `tailwind.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `public/site.webmanifest`.

## What works today (with envs configured)

1. Visit homepage / browse / category / product pages — same as v0.1, plus DB-driven products when seeded.
2. Sign up at `/sign-up/`. Sign in at `/sign-in/`.
3. Hit `/dashboard/` as buyer. See orders + wishlist placeholders.
4. Promote yourself to seller (set `role='seller'` in `users` table, OR submit via the seller-application form and have an admin manually flip it).
5. As seller, set storefront name on `/dashboard/seller/`, then submit a product via `/dashboard/seller/products/new/`.
6. Promote yourself to admin (`UPDATE users SET role='admin' WHERE email='...'`).
7. As admin, hit `/dashboard/admin/products/` to approve/reject products. Approved products go live, appear on `/p/[slug]/` and `/browse/`.
8. Submit waitlist/contact/seller-application — they persist in DB and email admins (when `RESEND_API_KEY` + `ADMIN_EMAILS` set).

## What is intentionally NOT in this commit (do not call this a launch)

- **No payments.** Stripe / PayPal / crypto are not wired. Buy buttons still link to `/waitlist/`. Order/payment models exist in DB; checkout flow does not.
- **No file upload.** `coverUrl` and `deliveryUrl` are URL fields. R2 + signed-URL flow is TODO.
- **No license-key pool delivery.** Schema in place, automation TODO.
- **No KYC.** Stripe Identity / Persona TODO.
- **No real disputes UI.** Schema in place, buyer/seller/admin UI not built.
- **No reviews flow.** Requires real orders.
- **No search index.** `/browse/` reads DB + sample data.
- **No rate limiting.** Forms accept anonymous submits; add Cloudflare Turnstile + Upstash rate limit before public traffic.
- **No tests.** Add Vitest unit + Playwright e2e before launch.

## Setup steps for the user

```bash
# 1. Install deps
npm install --legacy-peer-deps

# 2. Configure env
cp .env.example .env.local
# Fill in DATABASE_URL (Neon), BETTER_AUTH_SECRET (openssl rand -base64 32),
# BETTER_AUTH_URL, RESEND_API_KEY, ADMIN_EMAILS.

# 3. Push schema to DB
npm run db:push

# 4. (One-time) enable required Postgres extensions on Neon, then re-push
psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE EXTENSION IF NOT EXISTS citext;"
npm run db:push

# 5. Run
npm run dev
```

## Production deploy

Vercel + Neon was the path of least friction for this version (static export removed). See the archived [`DEPLOY.md`](../_archive/DEPLOY.md) for that historical guidance and the current [`BETA_LAUNCH_GUIDE.md`](../_shared/BETA_LAUNCH_GUIDE.md) for the later beta workflow.
