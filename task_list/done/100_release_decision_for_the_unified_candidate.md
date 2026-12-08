---
id: "100"
title: Release decision for the unified candidate
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-decision
files:
  - FINDINGS.md
  - kept-data/MANIFEST.md
  - kept-data/2026-12-08-unified-decision.json
created: 2026-12-08
---
# Release decision for the unified candidate

## Goal

Release the unified candidate or keep deployed, by the PLAN.md Step 4 rule. Runs even when a paid check failed or left nothing usable.

Adopt if: every Step 3 rule in PLAN.md holds on both models, and on each model the candidate's raw-token subtotal is settled as at most deployed's

## Plan

1. Combine the four Step 3 results and u2-pin's startup measure into one kept-data JSON with a manifest line. A check that failed or left nothing usable counts as its rules failing. 2. Apply each Step 3 rule per model. 3. Compare raw tokens per check and per model, same roles and runs, with the PLAN.md bounds rule; mark unsettled comparisons inconclusive. 4. Record release or keep deployed, with every failing or unsettled rule, in FINDINGS.md. 5. Commit.

## Files

- FINDINGS.md (+27 -0, 1058 lines)
- kept-data/2026-12-08-unified-decision.json (+924 -0, 924 lines)
- kept-data/MANIFEST.md (+2 -0, 67 lines)

## Checked

- `node follow-up/unification/decision.cjs -> keep deployed, seven receipts`
- verdict: measured (adopt if: every Step 3 rule in PLAN.md holds on both models, and on each model the candidate's raw-token subtotal is settled as at most deployed's); result kept-data/2026-12-08-unified-decision.json sha256 4dcaf7e97c07; row in task_list/results.jsonl. Commit kept-data/2026-12-08-unified-decision.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 537 words
- repo structure, last commit → now: code files 417; lines 56,208; median length 92; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,823; internal imports 548; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

None.
