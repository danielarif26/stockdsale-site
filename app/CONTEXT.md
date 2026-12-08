# app — Next.js application surface

## Purpose

Hold App Router pages, layouts, metadata, server actions, and API route handlers.

## Inputs

- [`../_shared/architecture.md`](../_shared/architecture.md)
- [`../_shared/rules.md`](../_shared/rules.md)
- [`../package.json`](../package.json)

## Process

1. Read the target route and its imported services before editing.
2. Keep server components as the default and validate API input with Zod.
3. Apply auth, payment, database, and deployment approval gates before restricted work.

## Outputs

- Application routes and handlers under `app/`

## Check

Run `npm run typecheck -- --incremental false && npm run lint -- --no-cache` from the repository root.
