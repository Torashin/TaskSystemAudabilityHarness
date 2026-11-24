---
id: "20"
title: Queue items carry the harness's measures; merge queue-runner into harness-portable-measurable
status: done
session: ab76dfb4-f178-4fd3-a947-4383483184d2
files:
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/report.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_report.js
  - harness/README.md
  - FINDINGS.md
  - README.md
  - docs/study-3.md
created: 2026-11-24
---
# Queue items carry the harness's measures; merge queue-runner into harness-portable-measurable

## Goal

Each queue item's results row, the session page and task.js report give the measures task 17 added (minutes, priced tokens, finish refusals, repo structure change, checks), so a queue run is measured like any task

## Plan

1. lean.js: cost as numbers (minutes, priced, sessions) beside the cost line; pass them, the refusals and the checks to the results row. 2. queue.js: row.metrics; page shows minutes and tokens per item and totals. 3. report.js: a Queue section (states, verdicts, minutes and tokens per item, items per hour, refusals). 4. Tests. 5. Docs. 6. Merge into harness-portable-measurable only as the owner chooses (it is the live harness on this PC).

## Files

- FINDINGS.md (+7 -0, 801 lines)
- README.md (+4 -0, 232 lines)
- docs/study-3.md (+8 -0, 377 lines)
- harness/README.md (+11 -0, 489 lines)
- harness/task-system/lean.js (+25 -13, 268 lines)
- harness/task-system/queue.js (+21 -5, 280 lines)
- harness/task-system/report.js (+37 -2, 218 lines)
- harness/task-system/tests/test_lean_flow.js (+18 -1, 345 lines)
- harness/task-system/tests/test_report.js (+25 -1, 111 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 245 tests, 243 passed, 0 failed, 2 skipped (2 new: a queue item keeps finish's measures; report's Queue section); task.js report on study run runs4/single-1 -> Queue section lists 60 items by state, 10 finished by verdict, per item not measured (rows from before this task)`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.29 (was 0.28)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 535 words: bold-labels "4 items"
- repo structure, last commit → now: code files 285; lines 42,048 → 42,152; median length 92 → 93; 90th percentile length 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 264 → 265; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Merge into harness-portable-measurable: the owner's choice, because on this PC that branch's checkout is the live harness. 2. Task 19's left-over items 1, 2 and 4 still stand (paused tests, fresh workers not shown cheaper, .cjs not gated).
