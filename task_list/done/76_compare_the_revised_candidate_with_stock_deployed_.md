---
id: "76"
title: Compare the revised candidate with stock, deployed and Superpowers
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: comparison
files:
  - follow-up/fyld-queue/benchmark.cjs
  - follow-up/fyld-queue/fixture.cjs
  - follow-up/fyld-queue/benchmark.test.cjs
  - follow-up/fyld-queue/comparison.json
  - follow-up/fyld-queue/regression.json
  - follow-up/fyld-queue/regrade.cjs
created: 2026-11-29
---
# Compare the revised candidate with stock, deployed and Superpowers

## Goal

A single archived run cannot establish a saving. Run matched synthetic trials, grade the artifacts, capture all available token meters and show the controls alongside the historical workload scores. Expect to learn where the candidate earns its extra requests.

## Plan

1. Validate pinned profiles and replay the original queue bills. 2. Run matched live trials with the same model, fixture and cap. 3. Publish results, failures and limits on this page.

## Files

- follow-up/fyld-queue/benchmark.cjs (+169 -0, 169 lines)
- follow-up/fyld-queue/benchmark.test.cjs (+98 -0, 98 lines)
- follow-up/fyld-queue/comparison.json (+546 -0, 546 lines)
- follow-up/fyld-queue/fixture.cjs (+94 -0, 94 lines)
- follow-up/fyld-queue/regrade.cjs (+78 -0, 78 lines)
- follow-up/fyld-queue/regression.json (+483 -0, 483 lines)

## Checked

- `node follow-up/fyld-queue/benchmark.cjs --audit C:/tmp/h6/fyld-minute-LNLGJm -> 10 calibrated artifact replays. node --test follow-up/fyld-queue/benchmark.test.cjs -> 5 passed. The 45-file sweep passed 386 checks.`
- verdict: measured; result follow-up/fyld-queue/comparison.json sha256 242ad1a77d95; row in task_list/results.jsonl. Commit follow-up/fyld-queue/comparison.json with the work: an item that needs this result starts once it is committed
- cost: 25 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/benchmark.test.cjs::the common grade requires a correct repair, a real green and a committed citation, follow-up/fyld-queue/benchmark.test.cjs::a native adoption and its hashed receipt are scored separately from the common handoff, follow-up/fyld-queue/benchmark.test.cjs::the reversed block requires valid profiles and a metered handoff, follow-up/fyld-queue/benchmark.test.cjs::a command and its paired tool result corroborate the check, including the verified child process, follow-up/fyld-queue/benchmark.test.cjs::the offline judge distinguishes a known repair, the seeded sign error and invalid submissions
- new duplicate blocks: 0
- complexity share (functions over 10): 0.66 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 131 words
- repo structure, begin → now: code files 351 → 355; lines 49,573 → 50,012; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,714 → 3,721; internal imports 389 → 396; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The official three-job, DAG and owner-steered workloads still need a live revised run. Step 6 tests discovery of the verified close.
