---
id: "89"
title: Check whether a Windows-safe commit removes the commit retries
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: safe-commit
files:
  - follow-up/fyld-queue/decision/safe-commit.json
created: 2026-11-30
---
# Check whether a Windows-safe commit removes the commit retries

## Goal

Frozen and revised workers each recovered from a failed Git commit. Give one PowerShell-safe commit line. Expect zero failed commit commands.

Adopt if: Zero failed commit commands with the same grade and no more requests than the first-pass arm.

## Plan

1. Read the saved traces for the failed commit commands. 2. Add only the commit line to the first-pass arm. 3. node follow-up/fyld-queue/decision.cjs --run safe-commit. 4. Count failed commit commands and requests.

## Files

- follow-up/fyld-queue/decision/safe-commit.json (+244 -0, 244 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run safe-commit minute commit 1, then commit 2 -> two complete meters, zero failed commit commands`
- verdict: adopted (adopt if: Zero failed commit commands with the same grade and no more requests than the first-pass arm.); result follow-up/fyld-queue/decision/safe-commit.json sha256 f15b6476b701; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/safe-commit.json with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens priced as 444,220 input tokens (input ×1: 18; cache write ×1.25: 0, ×2: 17,683; cache read ×0.1: 3,584,112; output ×5: 10,085); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 120 words
- repo structure, begin → now: code files 367; lines 51,570; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733; internal imports 414; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Unchanged Superpowers on the same controller is still needed as the matched anchor. Item reverse runs it in both orders.
