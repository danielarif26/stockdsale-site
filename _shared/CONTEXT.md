# _shared — stable project reference

## Purpose

Hold facts and guides that apply across tasks so routing files can stay small.

## Inputs

- Preserved source instructions: [`pre-icm-AGENTS.md`](pre-icm-AGENTS.md) and [`pre-icm-CLAUDE.md`](pre-icm-CLAUDE.md)
- Verified repository scripts: [`../package.json`](../package.json)

## Process

1. Keep each fact in one reference file and link to it elsewhere.
2. Update guidance only when repository evidence or owner policy changes.
3. Keep historical findings in [`../reports/`](../reports/CONTEXT.md), not here.

## Outputs

- [`architecture.md`](architecture.md), [`commands.md`](commands.md), and [`rules.md`](rules.md)
- Current guides: [`BETA_LAUNCH_GUIDE.md`](BETA_LAUNCH_GUIDE.md), [`MERCHANT_CENTER_READINESS.md`](MERCHANT_CENTER_READINESS.md), and [`SEO_ECOMMERCE_GAPS.md`](SEO_ECOMMERCE_GAPS.md)

## Check

Run `python3 -I _tools/links.py` from the repository root.
