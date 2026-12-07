# assets — repository media

## Purpose

Hold media referenced from repository documentation or application source.

## Inputs

- References from [`../README.md`](../README.md) and application files

## Process

1. Search the repository for the exact filename before renaming or moving media.
2. Preserve referenced paths and review binary changes deliberately.

## Outputs

- Repository media under `assets/`

## Check

Run `git diff --check` from the repository root and confirm every changed media path still has a valid referrer.
