# architecture — product and code map

## Product

Stockd is a digital-product marketplace at stockdsale.com for independent creators selling digital goods.

## Stack

TypeScript strict mode; Next.js 14 App Router; Drizzle ORM; PostgreSQL on Neon; BetterAuth; Binance Pay V2; PayPal; Stripe; Cloudflare R2; Resend; Upstash Redis; Tailwind CSS 3; and Zod.

## Important files

| Path | Job |
|---|---|
| [`../db/schema.ts`](../db/schema.ts) | Drizzle schema |
| [`../lib/auth.ts`](../lib/auth.ts), [`../lib/auth-client.ts`](../lib/auth-client.ts) | BetterAuth server and client configuration |
| [`../lib/binance-pay.ts`](../lib/binance-pay.ts) | primary Binance Pay V2 provider |
| [`../lib/payments.ts`](../lib/payments.ts) | payment orchestration |
| [`../lib/email.ts`](../lib/email.ts) | Resend transactional email |
| [`../middleware.ts`](../middleware.ts) | authentication middleware |
| [`../reports/AUDIT_v0.5_security.md`](../reports/AUDIT_v0.5_security.md) | security audit to read before auth or payment work |

## Conventions

- TypeScript stays in strict mode; do not use `any`.
- Use server components by default and `"use client"` only when needed.
- Use server actions for mutations.
- Validate all API-boundary input with Zod.
- Never commit `.env.local` or any file containing real credentials.
