# scripts — maintenance and operator tooling

## Purpose

Hold local maintenance, migration, admin, and SEO scripts.

## Inputs

- Script definitions in [`../package.json`](../package.json)
- Operating rules in [`../_shared/rules.md`](../_shared/rules.md)
- Script-specific documentation, including [`seo/README.md`](seo/README.md)

## Process

1. Read the script and its package command before running it.
2. Treat database, admin, and deployment scripts as approval-gated operations.
3. Keep secret values out of commands, output, and documentation.

## Outputs

- Operator and maintenance scripts under `scripts/`

## Check

Run `npm run seo:lastmod:check` from the repository root for the current read-only SEO integrity check.
