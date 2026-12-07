# README v0.2 — archived project overview

<p align="center">
  <img src="assets/banner.svg" alt="Stockd banner" width="100%" />
  <img src="assets/hero.jpg" alt="floating digital marketplace cards" width="100%">
</p>

<h3 align="center">A Next.js marketplace for independent creators selling digital goods</h3>

<p align="center">
  <a href="https://img.shields.io/github/languages/top/danielarif26/stockdsale-site?style=for-the-badge"><img src="https://img.shields.io/github/languages/top/danielarif26/stockdsale-site?style=for-the-badge" alt="Language"/></a>
  <a href="https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge" alt="PRs Welcome"/></a>
  <a href="https://img.shields.io/github/last-commit/danielarif26/stockdsale-site?style=for-the-badge"><img src="https://img.shields.io/github/last-commit/danielarif26/stockdsale-site?style=for-the-badge" alt="Last Commit"/></a>
</p>

<p align="center">
  <a href="#stack">Stack</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#required-env">Env</a> ·
  <a href="#whats-intentionally-not-included">What's not included</a> ·
  <a href="https://github.com/danielarif26/stockdsale-site/issues">Issues</a>
</p>

---

# Stockd — stockdsale.com (v0.2)

Dynamic Next.js marketplace. Auth, roles, dashboards, product approval workflow, persistent forms, email backend.

> **Read [`AUDIT.md`](../reports/AUDIT.md) first.** It's the historical picture of what was complete vs. TODO for this version.
> **Read [`CHANGES.md`](../reports/CHANGES.md)** for the changed-files report from v0.1 → v0.2.

## Stack

- Next.js 14 (App Router, server components, server actions)
- TypeScript strict
- Tailwind 3
- Postgres (Neon) + Drizzle ORM
- BetterAuth (email/pw + Google OAuth + sessions in DB)
- Resend for email
- **Binance Pay (V2 merchant API) — primary checkout**
- PayPal (optional, off by default)
- Zod for validation
- Lucide icons

## Run locally

```bash
npm install --legacy-peer-deps
cp .env.example .env.local                # fill in real values
psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE EXTENSION IF NOT EXISTS citext;"
npm run db:push                           # sync Drizzle schema
npm run dev
# open http://localhost:3000
```

The app boots without a DB (SEO pages still render), but auth + dashboards + form submissions need a real `DATABASE_URL`.

## Required env

Minimum to function end-to-end:

| Var | Why |
|---|---|
| `DATABASE_URL` | Postgres on Neon |
| `BETTER_AUTH_SECRET` | Sign sessions (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Public origin (`https://stockdsale.com`) |
| `NEXT_PUBLIC_SITE_URL` | Same origin, for SEO meta |
| `RESEND_API_KEY` | Transactional email |
| `EMAIL_FROM` | Verified Resend sender |
| `ADMIN_EMAILS` | Comma-separated admin notifications |

Required for paid checkout (Binance Pay is the default):

| Var | Why |
|---|---|
| `BINANCE_PAY_API_KEY` | Merchant API key from Binance Pay merchant dashboard |
| `BINANCE_PAY_API_SECRET` | Merchant API secret (used to sign requests + verify webhooks) |

Optional:

- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` for Google sign-in
- `PAYPAL_CLIENT_ID` / `PAYPAL_SECRET` to turn on PayPal (requires implementing the webhook handler — currently a stub)
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` reserved for future

## Project layout

```
app/
  (public SEO surfaces)            page.tsx, browse/, c/[slug]/, p/[slug]/
  (legal/static)                   about/, terms/, privacy/, refund-policy/, dmca/, contact/, sell/, waitlist/
  api/auth/[...all]/route.ts       BetterAuth handler
  sign-in/, sign-up/               auth pages
  dashboard/                       buyer / seller / admin (gated by middleware)
components/                        UI primitives + shared parts
db/
  schema.ts                        Drizzle schema (one file, ~20 tables)
  client.ts                        DB singleton
lib/
  site.ts                          brand strings
  utils.ts                         formatters
  slug.ts                          slug + shortId helpers
  auth.ts                          BetterAuth server config
  auth-client.ts                   client SDK
  session.ts                       requireUser / requireRole helpers
  email.ts                         Resend wrapper + notifyAdmins
  products-source.ts               DB-first / sample-fallback product reads
  actions/
    forms.ts                       waitlist + contact + seller-application
    products.ts                    submit / approve / reject
    seller-onboard.ts              becomeSeller
data/                              seed products + categories (used as fallback + for browse v1)
middleware.ts                      protects /dashboard/*
```

## Become an admin

After signing up, run on Neon:

```sql
UPDATE users SET role='admin' WHERE email='you@email.com';
```

Reload `/dashboard/` and admin links appear.

## Deploy

Read the archived [`DEPLOY.md`](DEPLOY.md) for the deployment guidance that accompanied this version.

## What's intentionally NOT included

Read [`AUDIT.md`](../reports/AUDIT.md) section 5 for this version's historical limitations.

## About

This is the codebase behind [stockdsale.com](https://stockdsale.com) — Stockd, a marketplace where independent creators sell digital goods (AI prompts, Notion templates, design kits, code packs) with buyer protection built in. I'm S M Arifuzzaman; more of what I build lives at [smarifuzzaman.online](https://smarifuzzaman.online).

---

If this was useful, say hi on [X](https://x.com/shuvro_jaman) or
[Instagram](https://www.instagram.com/shuvroz) — and the build logs for projects like this one
land on the [SecretAIHub YouTube channel](https://www.youtube.com/@secretaihub).
