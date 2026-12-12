---
id: "81"
title: Compare a full worker with a task-only worker on the repaired candidate
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: worker-brief
files:
  - follow-up/fyld-queue/benchmark.cjs
  - follow-up/fyld-queue/claim-trial.cjs
  - follow-up/fyld-queue/regrade.cjs
  - follow-up/fyld-queue/benchmark.test.cjs
  - follow-up/fyld-queue/worker-brief.json
created: 2026-11-29
---
# Compare a full worker with a task-only worker on the repaired candidate

## Goal

Test the requested lightweight worker through the actual queue brief and verified command on the corrected harness.

## Plan

Give two fresh Haiku workers the same compact coding item and 60-second limit. One starts with the full harness and one starts stock with only the task CLI supplied. Check native startup, held-out cases, committed input-bound proof, one green and observed tokens.

## Files

- follow-up/fyld-queue/benchmark.cjs (+30 -11, 188 lines)
- follow-up/fyld-queue/benchmark.test.cjs (+19 -1, 132 lines)
- follow-up/fyld-queue/claim-trial.cjs (+22 -14, 66 lines)
- follow-up/fyld-queue/regrade.cjs (+1 -1, 78 lines)
- follow-up/fyld-queue/worker-brief.json (+380 -0, 380 lines)

## Checked

- `node follow-up/fyld-queue/claim-trial.cjs --dispatch 0231b2c40d0ceb0007b51df6808a04531d8a5909 -> two metered native completions and two verified commits. The Windows harness passed 388 checks and the controller passed 8.`
- verdict: measured; result follow-up/fyld-queue/worker-brief.json sha256 f4415437e704; row in task_list/results.jsonl. Commit follow-up/fyld-queue/worker-brief.json with the work: an item that needs this result starts once it is committed
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/benchmark.test.cjs::the dispatcher gives both clean workers identical runnable briefs, follow-up/fyld-queue/benchmark.test.cjs::an interrupted meter reserves the full allowance even when the provider reported a partial price
- new duplicate blocks: 0
- complexity share (functions over 10): 0.61 (was 0.5)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 122 words
- repo structure, begin → now: code files 357; lines 50,196 → 50,257; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 403; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The full three-job, owner-steered and DAG workloads have historical scores. The nested Linux board exit is the next stage.
