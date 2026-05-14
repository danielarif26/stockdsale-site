# Audit Report — stockdsale-site (v0.1 → v0.2)

**Verdict in one line:** v0.1 is a polished static SEO marketplace landing — production-grade as a *brochure*. It is **not** a working marketplace. v0.2 (in progress in this commit) lays the real foundation: dynamic app, DB, auth, roles, dashboards, server actions, email backend.

## 1. What is already complete (v0.1)

| Area | Status |
|---|---|
| Brand, design system, Tailwind config | ✅ done |
| Layout, header, footer, logo | ✅ done |
| Homepage with hero, value props, featured grid, CTA | ✅ done |
| Browse + 8 category pages | ✅ done |
| Product detail page with full schema.org JSON-LD (Product, Offer, AggregateRating, Breadcrumb, FAQPage) | ✅ done |
| Sell landing + fees table | ✅ done |
| Waitlist, contact, about, terms, privacy, refund-policy, dmca, 404 | ✅ done |
| sitemap.xml, robots.txt, OG image, favicon | ✅ done |
| Sample data: 12 products + 8 categories | ✅ done |
| TypeScript strict, lint clean | ✅ done |

## 2. What is only static / demo

| Surface | Reality |
|---|---|
| Products | 12 hard-coded objects in `data/products.ts`. No DB. |
| "Buy now" buttons | Link to /waitlist — no checkout. |
| Reviews / ratings | Numbers in JSON. No review DB. |
| Categories | Hard-coded. No CMS. |
| Search | Header link points to /browse. No search index. |
| Seller storefronts (`/s/[handle]/`) | Linked but route does not exist. |
| Forms (waitlist, contact, sell) | POST to user-configured endpoint OR no-op success. No persistence, no email. |
| Authentication | None. |
| User accounts | None. |
| Dashboards | None. |
| Output | Static export (`output: "export"`) — incompatible with auth, server actions, payments. |

## 3. What is missing for a real marketplace

Hard requirements before public launch:

- **Database layer.** Postgres + Drizzle with users, sellers, products, orders, deliveries, reviews, disputes, audit log.
- **Authentication.** BetterAuth: email/password, Google OAuth, sessions, 2FA-ready.
- **User roles.** buyer / seller / admin / support.
- **Seller dashboard.** Storefront management, product CRUD, sales analytics, payouts.
- **Admin dashboard.** Product approval queue, user management, dispute review, moderation log.
- **Product approval workflow.** Sellers submit → admin approves → product goes live.
- **Order / payment / delivery models.** DB tables and the surrounding API/server-action surface.
- **Payment integration.** Stripe Checkout (primary), PayPal (fallback), webhook handlers for `checkout.session.completed`, `charge.dispute.created`, `payout.*`. Idempotency table.
- **File / license delivery.** R2 (or S3) bucket, signed URLs, license-key pool with status state machine.
- **Email backend.** Resend integration for transactional email (verify, magic link, order confirmation, dispute updates, waitlist confirmation).
- **Form persistence.** Waitlist signups, contact messages, seller applications must land in the DB and trigger admin email.
- **Risk / fraud scoring.** Order risk score at checkout, velocity throttles via Redis.
- **Search index.** Meilisearch (or Postgres tsvector for v1) for /browse.
- **Legal compliance hooks.** GDPR data export/erasure, DMCA endpoint, audit log of admin actions.

## 4. What I am building next (this commit, in priority order)

1. ✅ Audit (this file).
2. ✅ Drop static export. Switch to dynamic Next.js app.
3. ✅ Update package.json with auth/DB/email deps.
4. ✅ Full Drizzle schema + DB client.
5. ✅ BetterAuth wiring + middleware + auth API route.
6. ✅ Auth pages (`/sign-in`, `/sign-up`).
7. ✅ Role-aware dashboard shell — buyer (`/dashboard`), seller (`/dashboard/seller`), admin (`/dashboard/admin`).
8. ✅ Seller product submission form (`/dashboard/seller/products/new`) with server action that writes to DB and queues for admin review.
9. ✅ Admin product moderation queue (`/dashboard/admin/products`) with approve/reject server actions.
10. ✅ Server actions for waitlist / contact / seller-application — persist to DB and email admin via Resend.
11. ✅ Email backend (`lib/email.ts`) — sendable from any server action or webhook.
12. ✅ Header updated with auth state (sign-in / user menu).
13. ✅ TypeScript check passes.
14. ✅ CHANGES.md — full changed-files report.

## 5. What is still unsafe / incomplete after this commit (do NOT launch yet)

This is the honest list. Everything below must be done before "real marketplace" status.

- **Payments (Binance Pay).** Wired in v0.3. Buyer can hit a real Binance Pay checkout if `BINANCE_PAY_API_KEY` + `BINANCE_PAY_API_SECRET` are set. Webhook signed (HMAC-SHA512) and idempotent. Refund endpoint stubbed in client lib. **Untested against live merchant keys in this build** — smoke test in sandbox before going live.
- **PayPal.** Off by default. Env vars present; webhook route returns 501 until the verification + handler are filled in.
- **Stripe.** Not wired.
- **Seller payouts.** Sellers earn `seller_net_cents` per item but there is no payout flow yet (Binance Payout API or manual disbursement is TODO).
- **File upload / license-key delivery.** Schema in place; signed-URL flow + R2 wiring + virus scan still TODO.
- **KYC / KYB.** Tier system exists in DB; Stripe Identity / Persona flows not wired.
- **Search index.** Browse page still reads from hard-coded sample for v0.2; replace with `db.select(...)` once products start landing — done in this commit only for product detail page.
- **Email deliverability.** SPF/DKIM/DMARC must be configured on stockdsale.com DNS before transactional email lands in primary inbox.
- **Rate limits + bot protection.** Forms accept anonymous submits — wire Cloudflare Turnstile + Upstash rate limit before opening to real traffic.
- **Disputes UI.** Schema present, buyer/seller-facing dispute open + reply UI not built yet.
- **Reviews flow.** Reviews require an `order_items.id` — needs real orders to test end-to-end.
- **Tests.** Zero automated tests currently. Add Vitest unit + Playwright e2e before launch.
- **Backups.** Configure Neon point-in-time recovery + an off-site nightly snapshot.
- **Privacy / cookie banner.** Privacy policy is written; no consent banner UI yet (required in EU for non-essential cookies).
- **Sanctions / OFAC checks.** Required if accepting payments globally; defer behind Stripe Connect KYB until Tier 2 sellers exist.
- **Dependency on local-only auth secrets.** Production needs real `BETTER_AUTH_SECRET`, OAuth client IDs, Resend key, and DATABASE_URL — all listed in `.env.example`.

## 6. What this commit does *not* claim

- Not a full marketplace.
- No payments live.
- No file delivery live.
- No KYC live.
- No real disputes UI.

## 7. What you can do *today* with v0.2

- Boot the app against a Neon Postgres URL.
- Sign up / sign in.
- Be promoted to seller (admin sets role).
- Submit a product → it lands in the admin queue.
- Admin approves → product goes live and appears on /browse.
- Submit waitlist / contact / seller-application forms — they persist in DB and email an admin.
