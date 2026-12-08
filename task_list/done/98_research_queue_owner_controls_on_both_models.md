---
id: "98"
title: Research-queue owner controls on both models
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-queue
files:
  - follow-up/unification/queue-results.cjs
  - follow-up/unification/tests/queue-results.test.cjs
  - kept-data/2026-12-08-unified-queue.json
  - kept-data/MANIFEST.md
  - kept-data/unified-0c9b07ef38d8-receipts/research-*.receipt.json
created: 2026-12-08
---
# Research-queue owner controls on both models

## Goal

Apply the five PLAN.md Step 3 research-queue rules on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 3 candidate runs on the frozen 5 December controller. Baseline: deployed's saved 3 (kept-data/2026-12-06-release-queue.json). 3. Claude Code: 3 candidate and 3 deployed runs on the ported controller, alternating. 4. Grade the five rules separately; count unreached controls as failed and report them. 5. Save a kept-data JSON with raw tokens, marking lower bounds, and a manifest line. 6. Commit.

## Files

- none changed

## Checked

- `node follow-up/unification/retain-receipts.cjs queue -> 0 of 9 receipts`
- verdict: inconclusive; no results file; row in task_list/results.jsonl
- cost: 54 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 142 words
- repo structure, last commit → now: code files 417; lines 56,208; median length 92; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,823; internal imports 548; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

This workload moves to the repaired comparison.
