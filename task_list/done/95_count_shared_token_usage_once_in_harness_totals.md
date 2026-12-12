---
id: "95"
title: Count shared token usage once in harness totals
status: done
session: 01a22be1-cd2a-74d2-80ea-301afd6b2131
files:
  - harness/task-system/usage.js
  - harness/task-system/usage-total.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/report.js
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_usage_totals.js
  - harness/task-system/tests/test_report.js
  - task_list/SESSION.md
  - harness/README.md
created: 2026-11-30
---
# Count shared token usage once in harness totals

## Goal

Show one combined price for repeated request IDs and distinguish older overlapping measurements from exact totals.

## Plan

1. Check matched benchmark receipts and reproduce the queue sum. 2. Save request-level meter evidence and use it for combined totals. 3. Test shared, separate and historical windows and refresh this board.

## Files

- harness/README.md (+7 -1, 630 lines)
- harness/task-system/lean.js (+24 -8, 395 lines)
- harness/task-system/queue-flow-view.js (+172 -0, 172 lines)
- harness/task-system/queue-flow.css (+122 -0, 122 lines)
- harness/task-system/queue-flow.js (+154 -0, 154 lines)
- harness/task-system/queue.js (+6 -4, 777 lines)
- harness/task-system/report.js (+8 -7, 222 lines)
- harness/task-system/session-page.js (+2 -1, 161 lines)
- harness/task-system/tests/test_queue_flow.js (+113 -0, 113 lines)
- harness/task-system/tests/test_report.js (+6 -2, 141 lines)
- harness/task-system/tests/test_usage_totals.js (+87 -0, 87 lines)
- harness/task-system/usage-total.js (+74 -0, 74 lines)
- harness/task-system/usage.js (+40 -21, 218 lines)

## Checked

- `node --test --test-concurrency=3 task-system/tests/test_usage_totals.js task-system/tests/test_usage.js task-system/tests/test_report.js task-system/tests/test_queue_flow.js task-system/tests/test_review_regressions.js task-system/tests/test_queue_claims.js task-system/tests/test_session_page_changes.js task-system/tests/test_followup_queue_reports.js task-system/tests/test_queue_integrity.js task-system/tests/test_verified_check.js task-system/tests/test_lean_flow.js task-system/tests/test_queue_gate_recovery.js -> 111 passed. The live queue page marks the five historical meters as overlapping.`
- cost: 16 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_queue_flow.js::the vertical clock uses recorded times, including simultaneous claims, and branches keep their own handoffs and checks, harness/task-system/tests/test_queue_flow.js::history uses a ledger-only finish and a hash-matched receipt when the ledger omitted the payload, harness/task-system/tests/test_queue_flow.js::an early result cannot finish an open claim, and an empty board can render without a journal, harness/task-system/tests/test_usage_totals.js::the historical 88/89 overlap never appears as 888,440 unique priced tokens, harness/task-system/tests/test_usage_totals.js::queue and ordinary finishes count shared parent and subagent requests once after a retry and transcript removal, harness/task-system/tests/test_usage_totals.js::latest usage per native ID wins, independent equal prices survive, and rounding happens after the union
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 188 words
- repo structure, last commit → now: code files 367 → 374; lines 51,493 → 52,371; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,727 → 3,745; internal imports 413 → 435; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none
