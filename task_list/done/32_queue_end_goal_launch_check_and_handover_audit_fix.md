---
id: "32"
title: Queue end goal, launch check and handover (audit fixes 1 and 7)
status: done
session: f23ea2e8-5bdf-4777-b88e-2ea946a756b0
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-check.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_lean_hooks.js
  - docs/queue-audit-validation.md
  - harness/task-system/lean-board.js
  - harness/task-system/tests/queue-fixture.js
created: 2026-11-25
---
# Queue end goal, launch check and handover (audit fixes 1 and 7)

## Goal

A queue item cannot start until the owner's end goal is written and every dependency can be met; the end goal, steers and decisions reach the page, every brief and the post-compaction note.

## Plan

1. queue-check.js: goal gaps, unknown ids, cycles, dead ends. 2. next and begin --from refuse on them; next names finished, waiting or stuck. 3. queue steer appends a dated owner steer to GOAL.md. 4. Page opens with the end goal and lists decisions from finish --left; brief carries both. 5. Session-start note carries goal, rules and decisions as text, with board-relative paths. 6. SKILL.md: write GOAL.md first, record steers. 7. Tests: new reproductions plus fixture updates; run all queue tests.

## Files

- docs/queue-audit-validation.md (+8 -1, 158 lines)
- harness/scripts/hooks/lean-session-note.js (+6 -5, 31 lines)
- harness/skills/experiment-queue/SKILL.md (+10 -3, 60 lines)
- harness/task-system/lean-board.js (+7 -1, 69 lines)
- harness/task-system/lean.js (+3 -9, 287 lines)
- harness/task-system/queue-check.js (+49 -0, 49 lines)
- harness/task-system/queue.js (+99 -21, 453 lines)
- harness/task-system/tests/queue-fixture.js (+42 -0, 42 lines)
- harness/task-system/tests/test_lean_flow.js (+2 -1, 519 lines)
- harness/task-system/tests/test_lean_hooks.js (+4 -2, 181 lines)
- harness/task-system/tests/test_queue_claims.js (+4 -15, 120 lines)
- harness/task-system/tests/test_queue_integrity.js (+100 -0, 100 lines)

## Checked

- `node --test harness/task-system/tests/test_*.js (session id unset) -> 277 passed, 0 failed; test_queue_integrity.js 5 of 5`
- cost: 8 min from begin to finish; Claude tokens priced as 953,478 input tokens (input ×1: 46; cache write ×1.25: 0, ×2: 68,928; cache read ×0.1: 5,843,563; output ×5: 46,244); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was 0.24)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 490 words
- repo structure, begin → now: code files 293 → 296; lines 43,464 → 43,726; median length 94; 90th percentile length 309; over 400 lines 23 → 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 287 → 294; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Fixes 2-6 and 8 from docs/queue-audit-validation.md follow in later tasks. Pre-existing: test_harness_invariants.js check 10a fails when CLAUDE_CODE_SESSION_ID is inherited from the calling session.
