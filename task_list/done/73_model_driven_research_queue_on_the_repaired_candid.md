---
id: "73"
title: Model-driven research queue on the repaired candidate and deployed
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-queue
files:
  - kept-data/2026-12-06-release-queue.json
  - kept-data/2026-12-06-release-queue.zip
  - kept-data/MANIFEST.md
created: 2026-12-06
---
# Model-driven research queue on the repaired candidate and deployed

## Goal

Show whether the repaired queue-only candidate controls a live research queue at least as well as deployed.

## Plan

1. Stage tree 1cd52de and the queue-only Codex home in C:/tmp/h6/fyld-release-7b7b9c8b25bb. 2. Run research.cjs: three runs per setup on the patched state-driven controller, GPT-6-luna high, one at a time, order rotated, 20 minute limit each, spend carried forward under the 3 dollar cap. 3. Grade each run offline: 12 controls, results reproduced, results committed and cited. 4. Save kept-data/2026-12-06-release-queue.json and its evidence zip.

## Files

- kept-data/2026-12-06-release-queue.json (+723 -0, 723 lines)
- kept-data/MANIFEST.md (+3 -0, 10 lines)

## Checked

- `node summary.cjs kept-data/2026-12-06-release-queue.json queue -> frozen controller: deployed 4,5,5 controls (14 of 36), 10 of 12 reproduced results committed and cited; unfixed candidate 4,3,6 (13), 6 of 10; 0 stuck tasks in either`
- verdict: measured; result kept-data/2026-12-06-release-queue.json sha256 fa8135fae8e8; row in task_list/results.jsonl. Commit kept-data/2026-12-06-release-queue.json with the work: an item that needs this result starts once it is committed
- cost: 206 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 246 words
- repo structure, begin → now: code files 370; lines 51,882 → 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The candidate's rank lock still refuses a relayed --steer reorder that leaves the rank unchanged; it changed no frozen-controller grade. The evidence zip is written at the end of rq-decision.
