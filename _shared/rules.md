# rules — scope, security, and approval contract

## Project boundary

- Work only in the current `stockdsale-site` worktree. The pre-ICM guide recorded the canonical project as `/Users/smarifuzzaman/openrouter/stockdsale-site` and prohibited reading, editing, or running sibling projects under `/Users/smarifuzzaman/openrouter`.
- Before any Git action, run `git status` or `git rev-parse --show-toplevel` to verify the repository root. The canonical folder was previously recorded as having no standalone `.git`; the current checkout is a Git worktree. The pre-ICM rule cited `AI_AGENT_BRIDGE_GUIDE.md`, but that file is not present in this repository.
- Keep every change inside the active project boundary and the task's declared write set.

## Working rules

- Make small, focused changes with one concern per change.
- Read a file before editing it.
- After meaningful work, report every modified file and why, plus lint, typecheck, and test results.
- Update [`../AI_HANDOFF.md`](../AI_HANDOFF.md) before finishing meaningful work.
- Run `git status` and `git diff`, then review both before finalizing.
- Never invent architecture, commands, or integrations. Mark unknown or unverified facts **UNKNOWN** instead of guessing.

## Security

- Never read, print, expose, upload, or commit secret values from `.env`, `.env.local`, or any credential-bearing file. Environment-variable names may be referenced; values may not.
- Treat Stripe, PayPal, Binance Pay, database, R2, Resend, and Upstash credentials and URLs as secrets because the application handles real payments and production data.
- Never add API keys or credentials.
- Read [`../reports/AUDIT_v0.5_security.md`](../reports/AUDIT_v0.5_security.md) before auth or payment work.
- Verify webhook signature validation exists before changing any payment handler.
- Never expose R2 or Binance Pay secrets in client-side code.
- `ADMIN_EMAILS` controls admin access and must be validated server-side only.
- `CRON_SECRET` is required in the request header for every cron endpoint.

## Approval gates

Get explicit user approval before destructive actions; deleting or overwriting files; dropping data; deployment or production changes; BetterAuth authentication or authorization changes; database migrations or schema changes; Stripe, PayPal, or Binance Pay billing/payment changes; adding API keys or external integrations; modifying R2, Resend, or Upstash; or running `db:generate`, `db:migrate`, `db:push`, `db:studio`, `seed`, or `pages:deploy`.
