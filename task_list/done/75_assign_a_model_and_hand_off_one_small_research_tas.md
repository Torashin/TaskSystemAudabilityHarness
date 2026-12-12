---
id: "75"
title: Assign a model and hand off one small research task
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: model-brief
files:
  - harness/task-system/queue-routing.js
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_board_context.js
  - harness/skills/experiment-queue/SKILL.md
  - follow-up/fyld-queue/model-brief.json
  - harness/task-system/board-context.js
  - harness/scripts/hooks/lean-stop-gate.js
created: 2026-11-29
---
# Assign a model and hand off one small research task

## Goal

Model-specific items can use existing claims and prerequisites. Add an optional model label and a short worker brief with the item, owner constraints and required evidence. Expect two independent items and a waiting merge to work without loading the full queue into each helper.

## Plan

1. Test matching workers, mismatches, untagged queues and a two-item merge. 2. Compare brief bytes and exercise a worker using only the task CLI.

## Files

- follow-up/fyld-queue/model-brief.json (+98 -0, 98 lines)
- harness/scripts/hooks/lean-stop-gate.js (+3 -2, 40 lines)
- harness/skills/experiment-queue/SKILL.md (+4 -0, 70 lines)
- harness/task-system/board-context.js (+5 -3, 172 lines)
- harness/task-system/lean.js (+5 -4, 379 lines)
- harness/task-system/queue-routing.js (+38 -0, 38 lines)
- harness/task-system/queue.js (+32 -18, 771 lines)
- harness/task-system/tests/test_board_context.js (+3 -1, 230 lines)
- harness/task-system/tests/test_queue_routing.js (+86 -0, 86 lines)

## Checked

- `node --test task-system/tests/test_queue_routing.js and five named suites -> 65 passed. git archive cc2e15d and CLI parity replay -> original item and brief hashes matched. node harness/tools/validate.cjs -> exit 0`
- verdict: adopted; result follow-up/fyld-queue/model-brief.json sha256 4c3f7f9425a0; row in task_list/results.jsonl. Commit follow-up/fyld-queue/model-brief.json with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_queue_routing.js::two independent confirmations go to their assigned workers and release one merge, harness/task-system/tests/test_queue_routing.js::the small research brief carries owner constraints and can run from an empty worker home, harness/task-system/tests/test_queue_routing.js::unassigned items keep their original fields and claims; an ordinary task cannot close a routed item, harness/task-system/tests/test_queue_routing.js::dispatch checks the owner goal and prerequisites before offering a routed item
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 267 words
- repo structure, begin → now: code files 349 → 351; lines 49,429 → 49,573; median length 92; 90th percentile length 289 → 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,709 → 3,714; internal imports 383 → 389; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Model labels express an assignment. Actual identity and token use require native receipts.
