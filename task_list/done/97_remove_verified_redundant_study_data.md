---
id: "97"
title: Remove verified redundant study data
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
item: four-clean
files:
  - follow-up/fyld-queue/four-way/cleanup.json
created: 2026-11-30
---
# Remove verified redundant study data

## Goal

Recover disk space from unused study copies while keeping original evidence and runner inputs.

## Plan

1. Verify old rehearsal copies against the pinned tools. 2. Remove only matched inactive files. 3. Record reclaimed bytes and recovery sources.

## Files

- follow-up/fyld-queue/four-way/cleanup.json (+29 -0, 29 lines)

## Checked

- `SHA-256 comparison of retained binaries and full decompressed log -> 129 duplicate files removed, 75,727,577,791 bytes recovered.`
- verdict: measured; result follow-up/fyld-queue/four-way/cleanup.json sha256 8d5b4d7b8944; row in task_list/results.jsonl. Commit follow-up/fyld-queue/four-way/cleanup.json with the work: an item that needs this result starts once it is committed
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 76 words
- repo structure, last commit → now: code files 385 → 388; lines 53,786 → 54,241; median length 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,751; internal imports 465 → 481; import cycles 2 → 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
