---
id: "33"
title: Queue readiness rule and committed evidence before release (audit fixes 2 and 3)
status: done
session: f23ea2e8-5bdf-4777-b88e-2ea946a756b0
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-check.js
  - harness/task-system/lean-board.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/queue-fixture.js
  - docs/queue-audit-validation.md
created: 2026-11-25
---
# Queue readiness rule and committed evidence before release (audit fixes 2 and 3)

## Goal

No task closes an item that is not ready; a success verdict needs its results file; a dependent needing a result or adoption starts only once that file is committed exactly as finish recorded it.

## Plan

1. checkVerdict: finish --item on an unclaimed item applies blocker(). 2. adopted/not-adopted/measured need --result; failed/inconclusive need --summary. 3. Row: result.blob from git hash-object (null when ignored or no git), commit renamed ran_at. 4. met(): evidence in HEAD equals blob (or sha256 for ignored files); not committed = wait, changed or missing = stuck. 5. Tests for H2a, H2b, H2c, H6; fixture updates. 6. Full suite.

## Files

- docs/queue-audit-validation.md (+6 -0, 164 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -2, 60 lines)
- harness/task-system/lean-board.js (+1 -1, 69 lines)
- harness/task-system/queue-check.js (+3 -3, 49 lines)
- harness/task-system/queue.js (+69 -17, 505 lines)
- harness/task-system/tests/queue-fixture.js (+7 -1, 48 lines)
- harness/task-system/tests/test_lean_flow.js (+17 -13, 523 lines)
- harness/task-system/tests/test_lean_hooks.js (+1 -1, 181 lines)
- harness/task-system/tests/test_queue_claims.js (+8 -8, 120 lines)
- harness/task-system/tests/test_queue_integrity.js (+82 -4, 178 lines)

## Checked

- `node --test harness/task-system/tests/test_*.js (session id unset) -> 282 passed, 0 failed; test_queue_integrity.js 10 of 10`
- cost: 5 min from begin to finish; Claude tokens priced as 508,905 input tokens (input ×1: 22; cache write ×1.25: 0, ×2: 34,279; cache read ×0.1: 3,295,253; output ×5: 22,160); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 354 words
- repo structure, begin → now: code files 296; lines 43,726 → 43,866; median length 94; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 294; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Fixes 4-6 (crash-safe begin/finish, item locks and cancellation, lane) and 8 (graders) follow. A results file changed after finish has no way back except restoring it: the item cannot be re-run.
