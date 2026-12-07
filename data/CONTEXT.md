# data — static and fallback content

## Purpose

Hold typed product, category, and blog records used for static pages or database fallbacks.

## Inputs

- Consumers under [`../app/`](../app/CONTEXT.md) and [`../lib/`](../lib/CONTEXT.md)
- Sitemap rules in [`../scripts/seo/README.md`](../scripts/seo/README.md)

## Process

1. Preserve record identifiers and schema compatibility with consumers.
2. Do not introduce fake ratings, reviews, discounts, or claims.
3. Refresh sitemap last-modified data only when authorized by the task.

## Outputs

- Typed static records under `data/`

## Check

Run `npm run typecheck -- --incremental false && npm run seo:lastmod:check` from the repository root.
