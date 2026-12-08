# reports — audit and change-history record shelf

## Purpose

Preserve versioned and dated project findings as historical records. Filenames remain unchanged so each record keeps its identity.

## Inputs

- Repository evidence captured at the time of each report
- Current project references in [`../_shared/`](../_shared/CONTEXT.md)

## Process

1. Treat each document as a time-bound record, not current operating truth.
2. Add new audits or changelogs as separate records rather than rewriting old findings.
3. Update links when a record moves; never move application code to match documentation.

## Outputs

- Audit records: [`AUDIT.md`](AUDIT.md), [`AUDIT_v0.4.md`](AUDIT_v0.4.md), [`AUDIT_v0.5_security.md`](AUDIT_v0.5_security.md), and [`SEO_AUDIT.md`](SEO_AUDIT.md)
- Change records: [`CHANGES.md`](CHANGES.md), [`CHANGES_v0.4.md`](CHANGES_v0.4.md), and [`CHANGES_v0.5.md`](CHANGES_v0.5.md)

## Check

Run `python3 -I _tools/links.py` from the repository root.
