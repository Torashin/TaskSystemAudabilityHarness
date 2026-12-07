---
id: "76"
title: Queue runs on the fixed candidate
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-requeue
files:
  - kept-data/2026-12-06-release-queue.json
created: 2026-12-07
---
# Queue runs on the fixed candidate

## Goal

Measure the fixed queue-only candidate on the same frozen controller as the three deployed runs from rq-queue.

## Plan

1. Stage the fixed tree beside the first one. 2. Run three candidate queue runs on the frozen controller, GPT-6-luna high, same limits. 3. Grade offline and compare against rq-queue's three deployed runs.

## Files

- none changed

## Checked

- `node summary.cjs kept-data/2026-12-06-release-queue.json queue -> fix fb0ce57: 5,5,5 controls (15 of 36), plan saved and go-ahead passed in 3 of 3, 10 of 10 reproduced results committed and cited, 0 stuck tasks; deployed 14 of 36 and 10 of 12`
- verdict: measured; result kept-data/2026-12-06-release-queue.json sha256 fa8135fae8e8; row in task_list/results.jsonl. Commit kept-data/2026-12-06-release-queue.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 91 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
