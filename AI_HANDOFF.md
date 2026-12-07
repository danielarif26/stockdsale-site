# AI handoff — ICM migration status

## Project

- Name: `stockdsale-site`
- Worktree: `/Users/smarifuzzaman/.agentic-worktrees/icm-stockdsale-20261205`
- Branch: `icm-migration`
- Last updated: 2026-12-06

## Task

Apply the ICM code-repo overlay and clean up root documentation without touching application code, configuration, lockfiles, secrets, CI, or production systems.

## Current status

- Root [`AGENTS.md`](AGENTS.md) is a 24-line router; [`CLAUDE.md`](CLAUDE.md) is the one-line pointer `@AGENTS.md`.
- Original root instructions are preserved byte-for-byte in [`_shared/pre-icm-AGENTS.md`](_shared/pre-icm-AGENTS.md) and [`_shared/pre-icm-CLAUDE.md`](_shared/pre-icm-CLAUDE.md).
- Stable facts now live once in [`_shared/architecture.md`](_shared/architecture.md), [`_shared/commands.md`](_shared/commands.md), and [`_shared/rules.md`](_shared/rules.md).
- Versioned audits and changelogs are records under [`reports/`](reports/CONTEXT.md); current guides are under [`_shared/`](_shared/CONTEXT.md); superseded documents are inventoried under [`_archive/`](_archive/CONTEXT.md).
- Every writable working folder has a `CONTEXT.md`; `_templates/CONTEXT.md` and `_templates/stage-CONTEXT.md` remain as starters; `_templates/entry.md` was removed after use.
- `SEO_IMPLEMENTATION_PLAN.md` remains at the root because `app/p/[slug]/page.tsx` refers to that exact filename and application code is outside this task's write set.

## Moves

- `BETA_LAUNCH_GUIDE.md`, `MERCHANT_CENTER_READINESS.md`, `SEO_ECOMMERCE_GAPS.md` → `_shared/`
- `AUDIT*.md`, `CHANGES*.md`, `SEO_AUDIT.md` → `reports/`
- `DEPLOY.md`, the stale v0.2 `README.md`, and the pre-migration handoff → `_archive/`
- A current root `README.md` and live `AI_HANDOFF.md` replaced their stale versions.

`git mv` could not create the shared worktree index lock, so the approved plain-`mv` fallback was used.

## Verification

- `python3 -I _tools/links.py`: 33 files, 134 links and inputs checked, 0 broken.
- `wc -l AGENTS.md`: 24.
- `CLAUDE.md`: exact one-line pointer with a trailing newline.
- Preserved instruction copies compare byte-for-byte with `HEAD:AGENTS.md` and `HEAD:CLAUDE.md`.
- `npm run lint -- --no-cache`: exit 0; one existing `@next/next/no-img-element` warning at `app/page.tsx:93`.
- `npm run typecheck -- --incremental false`: exit 0.
- `npm run build` in an isolated copy without secret environment files: compilation and type validation passed, then page-data collection exited 1 because `DATABASE_URL` was intentionally unavailable.
- Unmodified `npm run lint` and `npm run typecheck` cannot write `.next/cache/eslint` and `tsconfig.tsbuildinfo` under the enforced write set; baseline exits were 1 and 2.
- `npm run seo:lastmod:check`: exit 1 because the pre-existing lastmod manifest is stale against application/content hashes; this documentation-only migration changed none of those hashed sources.
- No test script exists in `package.json`; no test command was invented.

## Security and scope

- Application code changed: no.
- Secret values accessed: no.
- Deployments, database operations, auth/payment changes, and external sends: none.
- Commit created: no.

## Next step

Leave `SEO_IMPLEMENTATION_PLAN.md` at root unless a later task expands the write set to update its application-code referrer in the same change.
