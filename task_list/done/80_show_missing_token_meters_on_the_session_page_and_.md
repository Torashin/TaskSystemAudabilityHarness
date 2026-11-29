---
id: "80"
title: Show missing token meters on the session page and in reports
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: meter-coverage
files:
  - harness/task-system/usage.js
  - harness/task-system/queue.js
  - harness/task-system/report.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_report.js
  - follow-up/fyld-queue/meter-coverage.json
created: 2026-11-29
---
# Show missing token meters on the session page and in reports

## Goal

The live page currently calls five unmetered authoring items zero priced tokens. Distinguish an observed zero, missing meters and partial coverage.

## Plan

1. Use recorded numerical prices and their coverage on the session page and in the queue report. 2. Test old, mixed, zero and complete records without a model call.

## Files

- follow-up/fyld-queue/meter-coverage.json (+42 -0, 42 lines)
- harness/task-system/queue.js (+5 -3, 773 lines)
- harness/task-system/report.js (+6 -3, 221 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 527 lines)
- harness/task-system/tests/test_report.js (+24 -0, 137 lines)
- harness/task-system/usage.js (+6 -1, 199 lines)

## Checked

- `node --test task-system/tests/test_report.js -> 5 passed, including missing, mixed, zero and complete pricing. Three related shards passed 44 checks. SESSION.md now labels its own unmetered tasks.`
- verdict: adopted; result follow-up/fyld-queue/meter-coverage.json sha256 6a9034802d5a; row in task_list/results.jsonl. Commit follow-up/fyld-queue/meter-coverage.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_report.js::the page and queue report distinguish missing prices, partial coverage and a measured zero
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.5)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 118 words
- repo structure, begin → now: code files 357; lines 50,162 → 50,196; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 401 → 403; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
