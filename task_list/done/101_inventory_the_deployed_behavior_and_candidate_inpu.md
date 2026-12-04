---
id: "101"
title: Inventory the deployed behavior and candidate inputs
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: candidate-inputs
files:
  - README.md
  - kept-data/MANIFEST.md
  - kept-data/2026-12-04-inventory.md
created: 2026-12-04
---
# Inventory the deployed behavior and candidate inputs

## Goal

Identify all four setups and account for the 14 FYLD harness reports, the 13 queue and host reports, and READ1 before implementation.

## Plan

1. Read the overnight section of PLAN.md and both linked FYLD reports. Match each issue to its source, expected behavior, affected component and available receipt.
2. Check the deployed instructions and kept-data rule, candidate revision, stock profile, Superpowers pin, fixture locations and hook approval status. Record missing prerequisites. Prepare the owner review of the exact Fyld hooks for the run.
3. Save a Git-visible inventory with all 27 rows, the READ1 case, the proposed small patches and the gaps. Cite that result when closing the item. The inventory needs only the source paths checked.

## Files

- PLAN.md (+70 -0, 113 lines)
- README.md (+2 -0, 553 lines)
- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-04-inventory.md (+54 -0, 54 lines)
- kept-data/MANIFEST.md (+5 -0, 5 lines)

## Checked

- `Select-String on the inventory and Get-FileHash on the reports, instruction files and native receipt -> 27 issue rows, both installed instructions match, candidate tree matches the saved suite.`
- verdict: measured; result kept-data/2026-12-04-inventory.md sha256 27b02c301ad4; row in task_list/results.jsonl. Commit kept-data/2026-12-04-inventory.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 3 in 2023 words: same-opening "the", same-opening "the", bold-labels "6 items"
- repo structure, last commit → now: code files 394; lines 55,115; median length 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 508; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Added kept-data to README because the project had no named kept-data folder. December native preflights and hook trust remain to be checked.
