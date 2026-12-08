# stockdsale-site — repository router

This repository is the Stockd digital-product marketplace codebase, organized as an ICM code-repo overlay with a historical report shelf.

## Route by task

| Task | Go to |
|---|---|
| understand the system or find code | [root context](CONTEXT.md), then [architecture](./_shared/architecture.md) |
| install, run, lint, type-check, or inspect available scripts | [commands](./_shared/commands.md) |
| check security, approvals, scope, or working rules | [rules](./_shared/rules.md) |
| resume current work or report status | [AI handoff](AI_HANDOFF.md) |
| prepare a beta launch | [beta launch guide](./_shared/BETA_LAUNCH_GUIDE.md) |
| review audits and change history | [reports shelf](./reports/CONTEXT.md) |
| inspect superseded material | [archive](./_archive/CONTEXT.md) |
| create an ICM contract | [templates](./_templates/CONTEXT.md) |
| inspect the pre-ICM instructions | [original AGENTS](./_shared/pre-icm-AGENTS.md) and [original CLAUDE](./_shared/pre-icm-CLAUDE.md) |

## Must-know rules

- Work only in this worktree; never operate in sibling projects. [Full boundary](./_shared/rules.md#project-boundary)
- Never read, print, expose, upload, or commit secret values. [Security rules](./_shared/rules.md#security)
- Get explicit approval for production, auth, database, payment, integration, or destructive changes. [Approval gates](./_shared/rules.md#approval-gates)
- Read before editing, keep changes focused, and verify status and diff before handoff. [Working rules](./_shared/rules.md#working-rules)
