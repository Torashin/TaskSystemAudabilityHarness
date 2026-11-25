---
id: "34"
title: Queue crash safety, one change per item at a time, and the lane (audit fixes 4-6)
status: done
session: f23ea2e8-5bdf-4777-b88e-2ea946a756b0
files:
  - harness/task-system/queue-claim.js
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/queue-fixture.js
  - docs/queue-audit-validation.md
created: 2026-11-25
---
# Queue crash safety, one change per item at a time, and the lane (audit fixes 4-6)

## Goal

An interrupted begin or finish never strands an item or releases a dependent early; an owner's skip is never lost to a claim; only the lane accepts proposals; queue mode follows the lane, not session history.

## Plan

1. queue-claim.js: claim with attempt.json (task, session, time), abandoned after 2 min with no record, own claim accepted; per-item lock with exit-time release; LANE file. 2. setFields re-reads under the lock; take refuses an item skipped meanwhile and begin undoes its record and claim. 3. begin: id, claim, record, take, join lane. 4. finish: write the done record, then publish row, item and page. 5. skip of a running item records the cancellation; next, page and stop gate show it. 6. Proposals accepted or rejected only by the lane once it exists; queue lane joins it; adopt moves it; inQueue = lane member with an item ready or taken. 7. Tests: H3a, H3a', H3b, H4a with 20 concurrent rounds, H4b, hooks. Full suite.

## Files

- docs/queue-audit-validation.md (+8 -0, 172 lines)
- harness/scripts/hooks/lean-stop-gate.js (+6 -4, 31 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -0, 62 lines)
- harness/task-system/lean.js (+10 -3, 294 lines)
- harness/task-system/queue-claim.js (+87 -0, 87 lines)
- harness/task-system/queue.js (+104 -46, 563 lines)
- harness/task-system/tests/test_queue_claims.js (+5 -4, 121 lines)
- harness/task-system/tests/test_queue_integrity.js (+135 -0, 313 lines)

## Checked

- `node --test harness/task-system/tests/test_*.js (session id unset) -> 291 passed, 0 failed; race test 60 of 60 rounds; audit reproduction script on the patched harness -> 0 of 13 reproduce`
- cost: 10 min from begin to finish; Claude tokens priced as 1,639,207 input tokens (input ×1: 64; cache write ×1.25: 0, ×2: 83,348; cache read ×0.1: 11,687,320; output ×5: 60,743); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.31 (was 0.36)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 589 words
- repo structure, begin → now: code files 296 → 297; lines 43,866 → 44,156; median length 94; 90th percentile length 309 → 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 294 → 297; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Fix 8 (graders) follows. A new session is in queue mode only with HARNESS_LANE or after task.js queue lane; the controller that sets HARNESS_LANE is not built. Lock removal after 30 s can race if two commands find the same stale lock at once (needs a crashed command first).
