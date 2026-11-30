---
id: "87"
title: Supply the exact scoped claim in the assignment
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: claim
files:
  - follow-up/fyld-queue/decision/claim.json
created: 2026-11-30
---
# Supply the exact scoped claim in the assignment

## Goal

Eight of ten extra requests on the short repair came before the edit. Give the worker its exact claim command and file scope. Expect fewer requests before the edit with the same grade.

Adopt if: The claim arm passes 4/4 with a committed handoff and uses fewer requests before the edit than the matched baseline.

## Plan

1. Run the short repair with a 180-second limit: candidate with the saved prompt, then candidate with the same prompt plus the exact begin command. 2. node follow-up/fyld-queue/decision.cjs --run claim. 3. Count requests before the edit and compare complete meters.

## Files

- follow-up/fyld-queue/decision/claim.json (+438 -0, 438 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run claim minute base,claim 1, then claim,base 2 -> four complete meters, 4/4 hidden and a committed handoff in each`
- verdict: adopted (adopt if: The claim arm passes 4/4 with a committed handoff and uses fewer requests before the edit than the matched baseline.); result follow-up/fyld-queue/decision/claim.json sha256 a845fe7796a1; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/claim.json with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens priced as 489,534 input tokens (input ×1: 20; cache write ×1.25: 0, ×2: 18,753; cache read ×0.1: 3,975,129; output ×5: 10,899); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 143 words
- repo structure, begin → now: code files 367; lines 51,570; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733; internal imports 414; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Two runs per arm on one short repair. Item queue-assign carries the line to the three-job queue.
