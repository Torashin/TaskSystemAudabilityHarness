---
id: "72"
title: Restore the candidate's owner controls and result citations
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: owner-controls
files:
  - harness/core/AGENTS.md
  - harness/core/policy.json
  - harness/scripts/hooks/result-capture.js
  - harness/task-system/board-context.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/result-capture.js
  - harness/task-system/result-shapes.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_gate_recovery.js
  - harness/task-system/tests/test_result_capture.js
  - harness/tools/validate.cjs
  - follow-up/fyld-queue/owner-controls.json
created: 2026-11-29
---
# Restore the candidate's owner controls and result citations

## Goal

Deployed passed 8 of 12 live controls. Carry the frozen candidate into the working harness, then exercise pause, reorder, restart, independent worker delivery and evidence capture. Expect each worker to see each new steer once and idle hooks to emit zero repeated text.

## Plan

1. Compare the harness tree to d164eba. 2. Run test_board_context.js, test_queue_gate_recovery.js, test_result_capture.js and hold tests in bounded shards.

## Files

- follow-up/fyld-queue/owner-controls.json (+49 -0, 49 lines)
- harness/core/AGENTS.md (+5 -0, 64 lines)
- harness/core/policy.json (+10 -0, 90 lines)
- harness/scripts/hooks/result-capture.js (+20 -0, 20 lines)
- harness/task-system/board-context.js (+44 -13, 170 lines)
- harness/task-system/lean.js (+1 -1, 362 lines)
- harness/task-system/queue.js (+38 -19, 748 lines)
- harness/task-system/result-capture.js (+107 -0, 107 lines)
- harness/task-system/result-shapes.js (+112 -0, 112 lines)
- harness/task-system/tests/test_board_context.js (+87 -6, 228 lines)
- harness/task-system/tests/test_lean_flow.js (+2 -2, 527 lines)
- harness/task-system/tests/test_queue_gate_recovery.js (+65 -0, 65 lines)
- harness/task-system/tests/test_result_capture.js (+219 -0, 219 lines)
- harness/tools/validate.cjs (+1 -1, 194 lines)

## Checked

- `node --test task-system/tests/test_board_context.js and four named suites in owner-controls.json -> 71 passed. node harness/tools/validate.cjs -> exit 0`
- verdict: adopted; result follow-up/fyld-queue/owner-controls.json sha256 c338576c7abb; row in task_list/results.jsonl. Commit follow-up/fyld-queue/owner-controls.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_board_context.js::two workers each get a new steer once across separate resumptions, harness/task-system/tests/test_board_context.js::change notes keep whole pending facts within 4,096 bytes and recovery keeps queue priority, harness/task-system/tests/test_board_context.js::an eight-steer burst arrives whole in one note in the order the owner gave it, harness/task-system/tests/test_board_context.js::a twenty-steer overflow stays pending and is delivered whole without repeats, harness/task-system/tests/test_board_context.js::holds and a running-item cancellation precede a burst of steers, harness/task-system/tests/test_board_context.js::long owner words retain their distinct endings and a clipped note names the full record, harness/task-system/tests/test_queue_gate_recovery.js::owner-prefixed item IDs remain prerequisites beside an owner hold, harness/task-system/tests/test_queue_gate_recovery.js::an unquoted or empty owner condition fails before creating an item, and 14 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 270 words
- repo structure, last commit → now: code files 341 → 346; lines 48,422 → 49,076; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,703 → 3,709; internal imports 359 → 368; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Two actual worker confirmation runs still need a live owner-steered grade.
