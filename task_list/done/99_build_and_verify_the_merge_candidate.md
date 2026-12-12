---
id: "99"
title: Build and verify the merge candidate
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
item: four-product
files:
  - follow-up/fyld-queue/four-way/product.json
created: 2026-11-30
---
# Build and verify the merge candidate

## Goal

Make the candidate usable through the installed entry points for coding and queues, including owner priority and cancellation.

## Plan

1. Integrate required deployed and variant changes in the candidate checkout. 2. Test normal use, queue ownership, installation and renderer. 3. Freeze the measured product.

## Files

- follow-up/fyld-queue/four-way/product.json (+39 -0, 39 lines)

## Checked

- `Git tree and SHA-256 verification of both TAP files -> 422 native passes and two passes in a tagged clone, all 424 cases exercised.`
- verdict: measured; result follow-up/fyld-queue/four-way/product.json sha256 22904ae68e1a; row in task_list/results.jsonl. Commit follow-up/fyld-queue/four-way/product.json with the work: an item that needs this result starts once it is committed
- cost: 51 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 84 words
- repo structure, last commit → now: code files 394; lines 55,060 → 55,065; median length 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 508; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The live comparison determines the cost and quality of this product.
