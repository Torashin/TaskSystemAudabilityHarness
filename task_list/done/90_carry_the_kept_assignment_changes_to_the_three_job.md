---
id: "90"
title: Carry the kept assignment changes to the three-job coding queue
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: queue-assign
files:
  - follow-up/fyld-queue/decision/queue-assign.json
  - follow-up/fyld-queue/decision.cjs
  - follow-up/fyld-queue/decision-lines.cjs
  - follow-up/fyld-queue/decision.test.cjs
created: 2026-11-30
---
# Carry the kept assignment changes to the three-job coding queue

## Goal

Price the kept assignment changes on the workload that decides everyday coding. Compare with the coding-pair candidate and Superpowers.

## Plan

1. Add the kept lines to the release message for the candidate only. 2. node follow-up/fyld-queue/decision.cjs --run queue-assign. 3. Report the matched change in requests and raw tokens against the coding-pair candidate.

## Files

- follow-up/fyld-queue/decision-lines.cjs (+3 -0, 36 lines)
- follow-up/fyld-queue/decision.cjs (+5 -3, 225 lines)
- follow-up/fyld-queue/decision.test.cjs (+1 -1, 78 lines)
- follow-up/fyld-queue/decision/queue-assign.json (+571 -0, 571 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run queue-assign queue candidate-claim,candidate-close,candidate-commit 1, then candidate-plan 1 -> four complete meters, 75/75 hidden checks and 3/3 reader citations in each; node --test follow-up/fyld-queue/decision.test.cjs -> 5 passed`
- verdict: measured; result follow-up/fyld-queue/decision/queue-assign.json sha256 c6361f787a17; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/queue-assign.json with the work: an item that needs this result starts once it is committed
- cost: 21 min from begin to finish; Claude tokens priced as 907,044 input tokens (input ×1: 32; cache write ×1.25: 0, ×2: 45,025; cache read ×0.1: 6,853,166; output ×5: 26,329); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.58)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 115 words
- repo structure, begin → now: code files 367 → 369; lines 51,570 → 51,718; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733; internal imports 414 → 416; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

One run per arm. Item reverse repeats all six arms in the opposite order. The planning line was added after the first three arms showed 3 to 4 planning requests spent looking up queue commands.
