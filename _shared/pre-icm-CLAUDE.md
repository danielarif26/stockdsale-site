# stockdsale-site

Digital product marketplace at stockdsale.com.

## Stack
TypeScript strict · Next.js 14 (App Router) · Drizzle ORM · PostgreSQL (Neon) · BetterAuth · Binance Pay V2 · PayPal · Stripe · Cloudflare R2 · Resend · Upstash Redis · Tailwind 3 · Zod

## Install
```bash
npm install --legacy-peer-deps   # --legacy-peer-deps required
cp .env.example .env.local       # fill real values
psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE EXTENSION IF NOT EXISTS citext;"
npm run db:push
npm run dev                      # http://localhost:3000
```

## Key Commands
- `npm run db:studio` — Drizzle Studio (DB GUI)
- `npm run db:migrate` — run migrations
- `npm run typecheck` — TypeScript strict check
- `npm run pages:deploy` — deploy to Cloudflare Pages

## Important Files
- `db/schema.ts` — Drizzle schema
- `lib/auth.ts` / `lib/auth-client.ts` — BetterAuth config
- `lib/binance-pay.ts` — primary payment provider (Binance Pay V2)
- `lib/payments.ts` — payment orchestration
- `lib/email.ts` — Resend transactional email
- `middleware.ts` — auth middleware
- `AUDIT_v0.5_security.md` — read before any auth/payment changes

## Security Rules
- Read `AUDIT_v0.5_security.md` before touching auth or payment code
- Verify webhook signature validation exists before any payment handler change
- Never expose R2 or Binance Pay secrets in client-side code
- ADMIN_EMAILS env var controls admin access — validate server-side only
- CRON_SECRET required in request header for all cron endpoints
- Ask for approval before: DB schema changes, payment provider changes, auth config, deployment

## Conventions
- TypeScript strict mode — no `any`
- Server components by default; `"use client"` only when needed
- Server actions for mutations
- Zod for all input validation at API boundaries
- Never commit .env.local or any file containing real credentials
