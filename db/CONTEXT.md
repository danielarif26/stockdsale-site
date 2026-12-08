# db — persistence contract

## Purpose

Hold the Drizzle client and PostgreSQL schema.

## Inputs

- [`../_shared/architecture.md`](../_shared/architecture.md)
- Database approval rules in [`../_shared/rules.md`](../_shared/rules.md#approval-gates)
- Consumers under [`../lib/`](../lib/CONTEXT.md) and [`../app/`](../app/CONTEXT.md)

## Process

1. Read schema consumers before changing a table, enum, relation, or field.
2. Obtain explicit approval before schema changes or migration commands.
3. Never expose database credentials or production data.

## Outputs

- Drizzle schema and client modules under `db/`

## Check

Run `npm run typecheck -- --incremental false` from the repository root; do not run migration or push commands without approval.
