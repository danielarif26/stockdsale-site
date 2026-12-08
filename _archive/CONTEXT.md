# _archive — superseded documentation

## Purpose

Retain superseded documents for provenance without presenting them as current guidance.

## Inputs

- Documents proven superseded and checked for repository references before moving

## Process

1. Keep archived filenames unchanged unless a collision requires a provenance prefix.
2. Add one inventory line below for every archived item and its reason.
3. Never delete archived material during an ICM migration.

## Outputs

- [`DEPLOY.md`](DEPLOY.md) — v0.3 deployment guide superseded by the v0.5 [`beta launch guide`](../_shared/BETA_LAUNCH_GUIDE.md).
- [`README.md`](README.md) — v0.2 project overview superseded by the current root [`README.md`](../README.md).
- [`pre-icm-AI_HANDOFF.md`](pre-icm-AI_HANDOFF.md) — stale pre-migration handoff retained before resetting the live status source.

## Check

Run `python3 -I _tools/links.py` from the repository root.
