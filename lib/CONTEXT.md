# lib — server services and domain logic

## Purpose

Hold authentication, payments, email, storage, session, product, and utility modules.

## Inputs

- [`../_shared/architecture.md`](../_shared/architecture.md)
- [`../_shared/rules.md`](../_shared/rules.md)
- Schema from [`../db/`](../db/CONTEXT.md)

## Process

1. Trace callers before changing an exported contract.
2. Keep secrets server-side and verify authorization before sensitive actions.
3. Apply approval gates before auth, payment, database, or external-integration changes.

## Outputs

- Domain and infrastructure modules under `lib/`

## Check

Run `npm run typecheck -- --incremental false && npm run lint -- --no-cache` from the repository root.
