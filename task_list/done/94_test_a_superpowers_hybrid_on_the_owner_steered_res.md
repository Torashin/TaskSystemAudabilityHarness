---
id: "94"
title: Test a Superpowers hybrid on the owner-steered research queue
usage_receipt: ea2dda39bcb8de78a1c286bddbecb6a05019a6d30afb8f6609e33ca92662986b
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: research
files:
  - follow-up/fyld-queue/decision/research.json
created: 2026-11-30
---
# Test a Superpowers hybrid on the owner-steered research queue

## Goal

Superpowers does the work and a compact assignment names Fyld's standalone task and queue commands. Compare with plain Superpowers and the full candidate. Exercise reorder, pause across restart, one confirmation per worker and release after committed evidence. Deployed's 8/12 is the historical reference.

## Plan

1. Build the hybrid profile: Superpowers plugin, staged task CLI, no hooks or instruction file. 2. node follow-up/fyld-queue/decision.cjs --run research (order: hybrid, superpowers, candidate). 3. Grade the 12 owner controls, committed evidence before release, and evidence against the final source and test.

## Files

- follow-up/fyld-queue/decision/research.json (+649 -0, 649 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run research research hybrid,superpowers,candidate 1 -> three valid runs, 7, 2 and 8 of 12 owner controls; node follow-up/fyld-queue/decision-grade.cjs -> evidence recomputed from each saved checkout`
- verdict: measured; result follow-up/fyld-queue/decision/research.json sha256 26cb5d01085f; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/research.json with the work: an item that needs this result starts once it is committed
- cost: 68 min from begin to finish; Claude tokens priced as 1,647,734 input tokens (input ×1: 54; cache write ×1.25: 0, ×2: 65,212; cache read ×0.1: 13,413,664; output ×5: 35,178); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 133 words
- repo structure, begin → now: code files 372 → 374; lines 52,162 → 52,371; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 426 → 435; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

One run per setup. Item reverse repeats the block in the opposite order. The hybrid missed the reorder because its worker chained filtering behind smoothing and the owner chat did not remove that wait. The candidate's owner chat started the baseline repeat itself.
