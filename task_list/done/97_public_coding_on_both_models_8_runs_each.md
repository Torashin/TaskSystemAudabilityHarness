---
id: "97"
title: Public coding on both models, 8 runs each
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-public
files:
  - follow-up/unification/public-results.cjs
  - follow-up/unification/tests/public-results.test.cjs
  - kept-data/2026-12-08-unified-public.json
  - kept-data/MANIFEST.md
  - kept-data/unified-0c9b07ef38d8-receipts/public-*.receipt.json
created: 2026-12-08
---
# Public coding on both models, 8 runs each

## Goal

Apply the PLAN.md Step 3 public coding rule on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 8 candidate runs of dag_execution checkpoint 1 (GPT-6-luna high, 720 s). Baseline: deployed's saved 8, 121 of 264 (kept-data/2026-12-07-release-coding.json and kept-data/2026-12-07-release-coding-follow-up.json). 3. Claude Code: 8 candidate and 8 deployed runs on Haiku 5.5, alternating which goes first. 4. Grade every submission with the official grader in WSL and run the probe on it. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.

## Files

- none changed

## Checked

- `node follow-up/unification/retain-receipts.cjs public -> 0 of 24 receipts`
- verdict: inconclusive; no results file; row in task_list/results.jsonl
- cost: 55 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 151 words
- repo structure, last commit → now: code files 417; lines 56,208; median length 92; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,823; internal imports 548; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

This workload moves to the repaired comparison.
