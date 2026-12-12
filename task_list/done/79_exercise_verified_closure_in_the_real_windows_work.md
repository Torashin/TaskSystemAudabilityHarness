---
id: "79"
title: Exercise verified closure in the real Windows worker sandbox
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: native-check
files:
  - harness/task-system/result-shapes.js
  - harness/task-system/verified-check.js
  - harness/task-system/tests/test_verified_check.js
  - follow-up/fyld-queue/native-check.cjs
  - follow-up/fyld-queue/native-check.json
created: 2026-11-29
---
# Exercise verified closure in the real Windows worker sandbox

## Goal

The live worker reported that its regular source file could not be verified. Reproduce the refusal in the native worker sandbox, fix its cause and verify first-pass closure there.

## Plan

1. Reproduce against the pinned pre-fix harness without a model. 2. Keep file-boundary checks while correcting the observed failure. 3. Run the same CLI closure, receipt and dependency tests in identical isolation.

## Files

- follow-up/fyld-queue/native-check.cjs (+74 -0, 74 lines)
- follow-up/fyld-queue/native-check.json (+65 -0, 65 lines)
- harness/task-system/result-shapes.js (+7 -5, 114 lines)

## Checked

- `node follow-up/fyld-queue/native-check.cjs --check harness -> native offline pass in 6.4 s. Original returned EPERM before either check. Corrected code recorded one red, one green and commit-gated release. Three Windows regression shards passed 37 tests.`
- verdict: adopted; result follow-up/fyld-queue/native-check.json sha256 79fa259a81c9; row in task_list/results.jsonl. Commit follow-up/fyld-queue/native-check.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.65 (was 0.6)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 120 words
- repo structure, begin → now: code files 356 → 357; lines 50,086 → 50,162; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 399 → 401; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
