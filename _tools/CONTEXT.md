# _tools — ICM validation utilities

## Purpose

Hold workspace-structure tools copied from the ICM method.

## Inputs

- Markdown links and contract input paths across this repository

## Process

1. Keep utilities dependency-light and repository-relative.
2. Run tools from the repository root.
3. Do not hand-edit generated output when a tool owns it.

## Outputs

- [`links.py`](links.py), which validates Markdown links and contract inputs

## Check

Run `python3 -I _tools/links.py` from the repository root and require 0 broken paths.
