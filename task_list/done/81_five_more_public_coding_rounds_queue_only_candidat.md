---
id: "81"
title: Five more public coding rounds: queue-only candidate against deployed
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-coding-more
files:
  - kept-data/2026-12-07-release-coding-follow-up.json
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Five more public coding rounds: queue-only candidate against deployed

## Goal

Find out whether the queue-only candidate's lower public coding mean (10.0 against 13.7 over three runs) holds with eight runs each.

## Plan

1. Run node dag.cjs run 10 in C:/tmp/h6/fyld-release-v2-5ee16823 after the ordinary-coding runs: rounds 4 to 8, candidate and deployed only, alternating which goes first, same task, model, 720 s limit and 3 dollar cap. 2. Grade with /tmp/harness-scbench-20261128/runner/.venv/bin/python grade-dag.py in WSL. 3. Pool with rounds 1 to 3. 4. Save kept-data/2026-12-07-release-coding-follow-up.json.

## Files

- kept-data/2026-12-07-release-coding-follow-up.json (+1079 -0, 1079 lines)
- kept-data/MANIFEST.md (+3 -0, 25 lines)

## Checked

- `/tmp/harness-scbench-20261128/runner/.venv/bin/python grade-dag.py -> rounds 4-8: candidate 7, 14, 18, 16, 8; deployed 17, 15, 16, 17, 15; pooled over 8 runs: candidate mean 11.6 (SD 4.8), deployed 15.1 (SD 2.2)`
- verdict: measured; result kept-data/2026-12-07-release-coding-follow-up.json sha256 5a9f53a84b99; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-coding-follow-up.json with the work: an item that needs this result starts once it is committed
- cost: 94 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 168 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The cause of the candidate's low-scoring mode is unknown. A candidate fix would need its own pre-registered public coding runs.
