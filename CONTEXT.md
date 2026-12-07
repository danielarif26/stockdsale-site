# stockdsale-site — repository context

Stockd is a TypeScript and Next.js marketplace for independent creators selling digital goods at stockdsale.com.

## Form

This is a **code repo overlay**. Application code stays in its existing folders; ICM adds routing and contracts without moving code. Historical audits and changelogs form a **record library** in [`reports/`](reports/CONTEXT.md). This is not a content pipeline.

## Where things live

| Location | Purpose |
|---|---|
| [`app/`](app/CONTEXT.md) | Next.js routes, layouts, pages, actions, and API handlers |
| [`components/`](components/CONTEXT.md) | shared UI components |
| [`lib/`](lib/CONTEXT.md), [`db/`](db/CONTEXT.md), [`data/`](data/CONTEXT.md) | services, persistence, and fallback content |
| `public/`, [`assets/`](assets/CONTEXT.md) | public and repository media |
| [`scripts/`](scripts/CONTEXT.md) | maintenance and operator scripts |
| [`_shared/`](_shared/CONTEXT.md) | stable architecture, commands, rules, and current guides |
| [`reports/`](reports/CONTEXT.md) | historical audit and change records |
| [`_archive/`](_archive/CONTEXT.md) | superseded documents retained for provenance |
| [`_templates/`](_templates/CONTEXT.md), [`_tools/`](_tools/CONTEXT.md) | ICM starters and validation tools |

## Status source

Current operational state lives in [`AI_HANDOFF.md`](AI_HANDOFF.md). Repository state is confirmed with `git status --short` and `git diff`; generated ICM links are checked with `python3 -I _tools/links.py`.

## Deliberate ICM exception

`public/` has no `CONTEXT.md`: everything in that folder is served to visitors. Its contract is here: keep public claims consistent with live behavior, search for path consumers before renaming a file, and never put private operational data there.
