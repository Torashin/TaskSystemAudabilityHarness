---
id: "86"
title: Grade quality independently for every setup
usage_receipt: 1c6d8875572a7781914381f8a56f04d9247f917346d274c8bb22c9c078da9b1a
status: done
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
item: grade
files:
  - follow-up/fyld-queue/decision-grade.cjs
  - follow-up/fyld-queue/decision-grade.test.cjs
  - follow-up/fyld-queue/decision/grades.json
  - follow-up/fyld-queue/decision/gpt/grades.json
created: 2026-11-30
---
# Grade quality independently for every setup

## Goal

Score the common outcome for every setup: 75 contract checks, 13 seeded defects, failures on correct code and a fresh reader's citations for coding; each owner control and evidence match for research. List audit extras apart so a file format cannot decide the winner.

## Plan

1. Replay submitted tests twice on the clean reference and each seeded defect. 2. node follow-up/fyld-queue/decision.cjs --grade. 3. Write the common-outcome table and the separate audit table to follow-up/fyld-queue/decision/grades.json.

## Files

- follow-up/fyld-queue/decision-grade.cjs (+315 -0, 315 lines)
- follow-up/fyld-queue/decision-grade.test.cjs (+109 -0, 109 lines)
- follow-up/fyld-queue/decision/gpt/grades.json (+1675 -0, 1675 lines)
- follow-up/fyld-queue/decision/grades.json (+1474 -0, 1474 lines)

## Checked

- `node decision-grade.cjs --gpt -> graded 6 new runs (candidate research 1, audit Superpowers coding 1 and 2, lean hybrid coding 1 and 2, lean hybrid research 1)`
- verdict: measured; result follow-up/fyld-queue/decision/gpt/grades.json sha256 d488b5460951; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/gpt/grades.json with the work: an item that needs this result starts once it is committed
- cost: 446 min from begin to finish; Claude tokens priced as 11,676,738 input tokens (input ×1: 538; cache write ×1.25: 0, ×2: 626,972; cache read ×0.1: 88,079,010; output ×5: 322,871); 2 sessions
- tests the diff adds: follow-up/fyld-queue/decision-grade.test.cjs::a later setting passes only when the baseline result was committed before it started, follow-up/fyld-queue/decision-grade.test.cjs::successful result events link to distinct owner messages, follow-up/fyld-queue/decision-grade.test.cjs::release waits for the commit containing the reproduced result bytes, follow-up/fyld-queue/decision-grade.test.cjs::two GPT steers acknowledged in one completed turn count as two successful prompts, follow-up/fyld-queue/decision-grade.test.cjs::each start is paired with the result that finished just before it, follow-up/fyld-queue/decision-grade.test.cjs::the common coding outcome uses only what every setup can earn, follow-up/fyld-queue/decision-grade.test.cjs::a reader may run the public test from the package directory or the repository root, follow-up/fyld-queue/decision-grade.test.cjs::historical reader credit requires output from a test invocation, and 2 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 137 words
- repo structure, begin → now: code files 363 → 385; lines 51,207 → 53,786; median length 92 → 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,727 → 3,751; internal imports 409 → 465; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Grade the research repeat 2 runs when they are run.
