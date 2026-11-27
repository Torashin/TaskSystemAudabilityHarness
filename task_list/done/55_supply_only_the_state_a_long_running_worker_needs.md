---
id: "55"
title: Supply only the state a long-running worker needs
status: done
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
item: context
files:
  - harness/task-system/board-context.js
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/board-changes.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/core/policy.json
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_shared_queue_session.js
  - harness/task-system/tests/test_lean_owner.js
  - harness/README.md
  - follow-up/study-007/**
created: 2026-11-27
---
# Supply only the state a long-running worker needs

## Goal

Deliver a bounded summary on recovery and only changed facts while work is running.

## Plan

Reuse the existing session-start note and per-reader status code in an isolated candidate. Test first read, unchanged reads, owner changes, failed delivery, compaction, resume and a fresh worker. Save bytes and receipts in context.json.

## Files

- docs/current-harness-comparison.md (+39 -0, 39 lines)
- follow-up/study-007/context.cjs (+66 -0, 66 lines)
- follow-up/study-007/results/context.json (+199 -0, 199 lines)
- harness/README.md (+14 -0, 624 lines)
- harness/core/policy.json (+20 -0, 80 lines)
- harness/scripts/hooks/board-changes.js (+16 -0, 16 lines)
- harness/scripts/hooks/lean-session-note.js (+11 -7, 36 lines)
- harness/task-system/board-context.js (+133 -0, 133 lines)
- harness/task-system/lean.js (+12 -1, 348 lines)
- harness/task-system/queue.js (+7 -28, 612 lines)
- harness/task-system/tests/test_board_context.js (+86 -0, 86 lines)
- harness/task-system/tests/test_lean_hooks.js (+9 -5, 185 lines)
- harness/task-system/tests/test_queue_integrity.js (+5 -6, 312 lines)
- harness/tools/dispatch.cjs (+8 -1, 293 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js (in harness/) -> 315 pass, 0 fail, 2 skipped (new: task-system/tests/test_board_context.js, 5 tests); node follow-up/study-007/context.cjs -> candidate unchanged boundaries 0 bytes, owner steer 158 bytes once, lost delivery given again, compaction 696 bytes vs deployed 2,266`
- verdict: measured; result follow-up/study-007/results/context.json sha256 6623f8344527; row in task_list/results.jsonl. Commit follow-up/study-007/results/context.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens priced as 1,283,741 input tokens (input ×1: 54; cache write ×1.25: 0, ×2: 51,729; cache read ×0.1: 9,821,789; output ×5: 39,610); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 684 words
- repo structure, begin → now: code files 309 → 313; lines 45,313 → 45,618; median length 94 → 92; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 310 → 320; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Effects on model behaviour and whole-job tokens are unmeasured; the endurance stage runs them. The boundary hook adds about 60 ms per tool call. Codex's handling of PreToolUse additionalContext is untested.
