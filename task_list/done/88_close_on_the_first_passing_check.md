---
id: "88"
title: Close on the first passing check
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: close-once
files:
  - follow-up/fyld-queue/decision/close-once.json
created: 2026-11-30
---
# Close on the first passing check

## Goal

The frozen worker wrote evidence and repeated a green check on every job. Tell the worker to run its first check through finish --run, which already exists. Expect one green check per job and no separate evidence request.

Adopt if: One green check on the final source, a committed hashed receipt, and fewer requests after the edit than the claim arm.

## Plan

1. Add only the finish --run line to the claim arm's assignment. 2. node follow-up/fyld-queue/decision.cjs --run close-once. 3. Count green checks on the final source and requests after the edit.

## Files

- follow-up/fyld-queue/decision/close-once.json (+244 -0, 244 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run close-once minute close 1, then close 2 -> two complete meters, one green check on the final source in each`
- verdict: adopted (adopt if: One green check on the final source, a committed hashed receipt, and fewer requests after the edit than the claim arm.); result follow-up/fyld-queue/decision/close-once.json sha256 08b2274ebe93; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/close-once.json with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens priced as 444,220 input tokens (input ×1: 18; cache write ×1.25: 0, ×2: 17,683; cache read ×0.1: 3,584,112; output ×5: 10,085); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 138 words
- repo structure, begin → now: code files 367; lines 51,570; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733; internal imports 414; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

One failed commit command remained in the second run. Item safe-commit tests that.
