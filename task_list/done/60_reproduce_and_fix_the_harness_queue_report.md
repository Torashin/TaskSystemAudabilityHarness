---
id: "60"
title: Reproduce and fix the harness queue report
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - harness/task-system/tests/test_live_queue_regressions.js
  - harness/task-system/queue.js
  - harness/task-system/queue-claim.js
  - harness/task-system/queue-hold.js
  - harness/task-system/lean.js
  - harness/task-system/lean-board.js
  - harness/task-system/board-context.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/checks/run.cjs
  - harness/checks/structure.cjs
  - harness/task-system/HOWTO.md
  - FINDINGS.md
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_queue_integrity.js
created: 2026-11-27
---
# Reproduce and fix the harness queue report

## Goal

Reproduce each reported queue issue and keep a failing-then-passing check in the harness suite.

## Plan

1. Recreate each case on a scratch board and check the saved report evidence. 2. Fix the confirmed issues and test their boundaries. 3. Run the harness suite and record the results.

## Files

- FINDINGS.md (+12 -0, 852 lines)
- harness/task-system/HOWTO.md (+5 -0, 207 lines)
- harness/task-system/lean-board.js (+24 -1, 97 lines)
- harness/task-system/lean.js (+12 -9, 356 lines)
- harness/task-system/queue-claim.js (+10 -2, 105 lines)
- harness/task-system/queue-hold.js (+21 -3, 60 lines)
- harness/task-system/queue.js (+35 -11, 670 lines)
- harness/task-system/session-page.js (+1 -0, 141 lines)
- harness/task-system/tests/test_live_queue_regressions.js (+113 -0, 113 lines)
- harness/task-system/tests/test_queue_integrity.js (+1 -1, 312 lines)

## Checked

- `node --test harness/task-system/tests/test_live_queue_regressions.js harness/task-system/tests/test_queue_integrity.js -> 26 passed; git diff --check -> clean`
- cost: 16 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_live_queue_regressions.js::a fresh brief caps old decisions on an 89-result board and points to the ledger, harness/task-system/tests/test_live_queue_regressions.js::lane registration and full status distinguish a recent action from an undated legacy lane, harness/task-system/tests/test_live_queue_regressions.js::begin dates a conflicting session record even when the session left it open, harness/task-system/tests/test_live_queue_regressions.js::begin on a released queue omits the previous task’s pause reminder, harness/task-system/tests/test_live_queue_regressions.js::finish leaves an owner-held board README out of the commit instructions, harness/task-system/tests/test_live_queue_regressions.js::finish accounts for 12 newly repeated lines when only one line was added to a matching window, harness/task-system/tests/test_live_queue_regressions.js::finish credits a tracked STATE deletion to the session that released it
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.37)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 303 words
- repo structure, begin → now: code files 330 → 331; lines 47,257 → 47,447; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344 → 346; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Fresh session cleanup and fast regression runs will use separate task records on this branch.
