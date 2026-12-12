---
id: "78"
title: Show the first-pass command on a direct coding claim
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: claim-hint
files:
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_verified_check.js
  - follow-up/fyld-queue/benchmark.cjs
  - follow-up/fyld-queue/claim-trial.cjs
  - follow-up/fyld-queue/claim-hint.json
  - follow-up/fyld-queue/benchmark.test.cjs
created: 2026-11-29
---
# Show the first-pass command on a direct coding claim

## Goal

Both live revised workers bypassed the verified check on direct claims. Show the option once when a queue worker claims code.

## Plan

1. Keep ordinary and research-only claims quiet. 2. Run the claim and context regressions. 3. Compare two fresh one-minute workers against the pinned candidate and grade their receipts.

## Files

- follow-up/fyld-queue/benchmark.cjs (+3 -3, 169 lines)
- follow-up/fyld-queue/benchmark.test.cjs (+16 -0, 114 lines)
- follow-up/fyld-queue/claim-hint.json (+198 -0, 198 lines)
- follow-up/fyld-queue/claim-trial.cjs (+58 -0, 58 lines)

## Checked

- `node follow-up/fyld-queue/claim-trial.cjs --run ca0f143fe592a7f63a98833347af1bea8983eeb1 -> 2 live trials, 2 command attempts, 0 committed verified receipts. git diff --exit-code d39c91b -- harness -> restored exactly.`
- verdict: not-adopted; result follow-up/fyld-queue/claim-hint.json sha256 682f12e5db66; row in task_list/results.jsonl. Commit follow-up/fyld-queue/claim-hint.json with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/benchmark.test.cjs::the follow-up needs a committed receipt bound to both inputs and one green per completed artifact
- new duplicate blocks: 0
- complexity share (functions over 10): 0.71 (was 0.81)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 117 words
- repo structure, begin → now: code files 355 → 356; lines 50,012 → 50,086; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 396 → 399; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Native-check will reproduce the real worker failure offline.
