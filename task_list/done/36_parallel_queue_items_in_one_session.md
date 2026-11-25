---
id: "36"
title: Parallel queue items in one session
status: done
session: 01a21319-05ae-7c30-b476-60baf055d6ee
files:
  - harness/task-system/lean.js
  - harness/task-system/lean-board.js
  - harness/task-system/queue.js
  - harness/task-system/queue-claim.js
  - harness/task-system/board-page.js
  - harness/task-system/tests/test_shared_queue_session.js
  - harness/scripts/hooks/task-gate.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - docs/queue-audit-validation.md
created: 2026-11-25
---
# Parallel queue items in one session

## Goal

Helpers that inherit one session ID can begin and finish distinct queue items while the parent keeps its own task record.

## Plan

1. Reproduce a shared session with a parent task and two queue items. 2. Select records by item or task for finish and files add. 3. Keep claims exclusive and allow writes listed by any open task of the session. 4. Show recovery steps in briefs and run the harness tests.

## Files

- docs/queue-audit-validation.md (+4 -0, 181 lines)
- harness/core/AGENTS.md (+3 -3, 57 lines)
- harness/scripts/hooks/lean-session-note.js (+9 -8, 32 lines)
- harness/scripts/hooks/lean-stop-gate.js (+9 -3, 37 lines)
- harness/scripts/hooks/task-gate.js (+19 -16, 204 lines)
- harness/skills/experiment-queue/SKILL.md (+5 -2, 65 lines)
- harness/task-system/board-page.js (+12 -9, 96 lines)
- harness/task-system/lean-board.js (+14 -9, 74 lines)
- harness/task-system/lean.js (+80 -40, 334 lines)
- harness/task-system/queue-claim.js (+22 -13, 96 lines)
- harness/task-system/queue.js (+30 -11, 582 lines)
- harness/task-system/tests/test_shared_queue_session.js (+156 -0, 156 lines)

## Checked

- `node --test harness/task-system/tests/test_*.js harness/scripts/hooks/tests/*.js -> 301 passed, 2 skipped; node harness/tools/validate.cjs -> 21 passed; git diff --check -> no whitespace errors`
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.25 (was 0.27)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 578 words
- repo structure, begin → now: code files 300 → 301; lines 44,317 → 44,559; median length 92 → 94; 90th percentile length 309 → 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689 → 3,691; internal imports 300 → 303; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Live Claude helper retest after branch rollout. Commit and merge await the owner decision.
