# stockdsale-site — Agent Guidelines (Codex / non-Claude AI)

## Project

Digital product marketplace at **stockdsale.com**. Stack (verified from CLAUDE.md): TypeScript strict · Next.js 14 (App Router) · Drizzle ORM · PostgreSQL (Neon) · BetterAuth · Binance Pay V2 · PayPal · Stripe · Cloudflare R2 · Resend · Upstash Redis · Tailwind 3 · Zod. Full details in **CLAUDE.md**.

## Read first (every session)

1. **CLAUDE.md** — project rules, stack, install steps (authoritative)
2. **README.md** — overview
3. **AI_HANDOFF.md** — current task state left by the previous AI

Follow the rules in CLAUDE.md. This file mirrors them for Codex; if they ever conflict, CLAUDE.md wins.

## Project boundary

* This project is `/Users/smarifuzzaman/openrouter/stockdsale-site`.
* Do NOT read, edit, or run sibling projects under `/Users/smarifuzzaman/openrouter`.
* This folder has **no own `.git`** — verify with `git status` where the repo root is before any git action (see AI_AGENT_BRIDGE_GUIDE.md).

## Commands (verified from package.json + CLAUDE.md — run from this folder)

```bash
npm install --legacy-peer-deps   # REQUIRED flag (per CLAUDE.md)
npm run dev                      # next dev
npm run build                    # next build
npm run start                    # next start
npm run lint                     # next lint
npm run typecheck                # tsc --noEmit
```

Database / deploy commands — **require user approval before running** (see below):

```bash
npm run db:generate    # drizzle-kit generate
npm run db:migrate     # drizzle-kit migrate   (DB migration)
npm run db:push        # drizzle-kit push       (DB schema change)
npm run db:studio      # drizzle-kit studio
npm run seed           # tsx scripts/seed.ts
npm run pages:deploy   # Cloudflare Pages deploy (PRODUCTION)
```

* Test command: **UNKNOWN** — no test script in package.json. Do not invent one.

## Working rules

* Make **small, focused** changes — one concern per change.
* Read a file before editing it.
* After any meaningful change, report: (1) a summary of every modified file and why, (2) lint/typecheck/test results.
* Update **AI_HANDOFF.md** before finishing a meaningful task.
* Run `git status` and `git diff` and review them before finalising work.
* Keep all changes inside this project boundary.

## Security

* Never read, print, expose, upload, or commit secret values from `.env` / `.env.local` files.
* This app handles real payments (Stripe / PayPal / Binance Pay) and a production database — treat all keys and DB URLs as secret.
* You may reference env var **names**, never their values.
* Do not add new API keys or credentials.

## Require explicit user approval before

* Destructive actions (deleting/overwriting files, dropping data)
* Deployment or any production change (`pages:deploy`)
* Authentication / authorization changes (BetterAuth)
* Database migrations or schema changes (`db:migrate`, `db:push`)
* Billing / payment changes (Stripe / PayPal / Binance Pay)
* Adding API keys or new external integrations
* Modifying existing external integrations (R2, Resend, Upstash)

## Honesty

* Never invent architecture, commands, or integrations.
* If something is unknown or unverified, mark it **UNKNOWN**. Do not guess.
