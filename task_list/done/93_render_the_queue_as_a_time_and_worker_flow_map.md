---
id: "93"
title: Render the queue as a time and worker flow map
status: done
session: 01a22be1-cd2a-74d2-80ea-301afd6b2131
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-flow.js
  - harness/task-system/queue-flow-view.js
  - harness/task-system/queue-flow.css
  - harness/task-system/tests/test_queue_flow.js
  - task_list/queue-flow.html
  - harness/task-system/report.js
  - harness/task-system/lean.js
created: 2026-11-30
---
# Render the queue as a time and worker flow map

## Goal

Render a local map of recorded queue work with time, workers, usage and evidence.

## Plan

1. Join queue items, journal entries and saved results. 2. Render a time axis and task branches. 3. Test recorded and missing data and generate the map from this board.

## Files

- harness/task-system/lean.js (+4 -0, 383 lines)
- harness/task-system/queue-flow-view.js (+172 -0, 172 lines)
- harness/task-system/queue-flow.css (+122 -0, 122 lines)
- harness/task-system/queue-flow.js (+154 -0, 154 lines)
- harness/task-system/queue.js (+1 -0, 776 lines)
- harness/task-system/report.js (+1 -1, 221 lines)
- harness/task-system/tests/test_queue_flow.js (+113 -0, 113 lines)

## Checked

- `node --test task-system/tests/test_queue_flow.js task-system/tests/test_report.js task-system/tests/test_followup_queue_reports.js task-system/tests/test_queue_routing.js task-system/tests/test_lean_flow.js -> 53 passed. Chromium opened 25 task branches across the two queues, checked 68 source links, and verified desktop and mobile layout.`
- cost: 18 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_queue_flow.js::the vertical clock uses recorded times, including simultaneous claims, and branches keep their own handoffs and checks, harness/task-system/tests/test_queue_flow.js::history uses a ledger-only finish and a hash-matched receipt when the ledger omitted the payload, harness/task-system/tests/test_queue_flow.js::an early result cannot finish an open claim, and an empty board can render without a journal
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 117 words
- repo structure, last commit → now: code files 365 → 372; lines 51,348 → 52,162; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,727 → 3,745; internal imports 411 → 426; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none
