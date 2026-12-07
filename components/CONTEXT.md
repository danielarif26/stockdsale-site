# components — shared user-interface components

## Purpose

Hold reusable React components shared by application routes.

## Inputs

- Callers under [`../app/`](../app/CONTEXT.md)
- [`../_shared/architecture.md`](../_shared/architecture.md)
- [`../_shared/rules.md`](../_shared/rules.md)

## Process

1. Read all direct callers before changing a public prop or behavior.
2. Keep client components limited to interactions that require browser state.
3. Preserve security boundaries around forms, uploads, sessions, and payments.

## Outputs

- Shared React components under `components/`

## Check

Run `npm run typecheck -- --incremental false && npm run lint -- --no-cache` from the repository root.
