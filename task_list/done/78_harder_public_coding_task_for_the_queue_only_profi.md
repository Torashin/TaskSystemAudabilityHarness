---
id: "78"
title: Harder public coding task for the queue-only profile
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-coding
files:
  - kept-data/2026-12-07-release-coding.json
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Harder public coding task for the queue-only profile

## Goal

Measure the queue-only candidate, deployed and Stock on the 33-check public coding task.

## Plan

1. Reuse the staged queue-only home. 2. Run the SlopCodeBench DAG checkpoint three times per setup, order rotated, GPT-6-luna high. 3. Grade with the official grader. 4. Save scores, named checks gained or lost against Stock and tokens in kept-data.

## Files

- kept-data/2026-12-07-release-coding.json (+524 -0, 524 lines)
- kept-data/MANIFEST.md (+6 -0, 16 lines)

## Checked

- `/tmp/harness-scbench-20261128/runner/.venv/bin/python grade-dag.py -> of 33 checks: candidate fb0ce57 6, 16, 8 (mean 10.0); deployed 10, 16, 15 (13.7); Stock 14, 10, 15 (13.0); no run hit the 720 s limit`
- verdict: measured; result kept-data/2026-12-07-release-coding.json sha256 c441a62e2d95; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-coding.json with the work: an item that needs this result starts once it is committed
- cost: 64 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 290 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Whether the queue-only profile's lower public coding mean is real needs more runs per setup; with scores spanning 5 to 10 points within each setup, about ten each would be needed. Not run here, to keep the pre-registered verdict and the machine load.
