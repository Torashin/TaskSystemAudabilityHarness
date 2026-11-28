---
id: "65"
title: Verify two sequential queue plans
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - harness/task-system/tests/test_sequential_queue_sessions.js
  - harness/task-system/tests/test_live_queue_regressions.js
  - harness/task-system/tests/test_shared_queue_session.js
  - harness/task-system/queue.js
  - harness/task-system/session-page.js
  - harness/task-system/lean.js
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_claims.js
  - tools/watch-harness-bugs.cjs
created: 2026-11-27
---
# Verify two sequential queue plans

## Goal

Run two complete plans on one board and verify the session page, queue order and archived evidence.

## Plan

1. Add an end-to-end test for two runs and measure the gap. 2. Correct the plan turnover and shared page writes that the test exposes. 3. Rerun the scenario and harness checks.

## Files

- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+17 -0, 78 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -1, 66 lines)
- harness/task-system/lean.js (+9 -4, 362 lines)
- harness/task-system/queue.js (+47 -16, 729 lines)
- harness/task-system/session-page.js (+10 -4, 159 lines)
- harness/task-system/tests/test_live_queue_regressions.js (+3 -1, 115 lines)
- harness/task-system/tests/test_queue_claims.js (+2 -1, 139 lines)
- harness/task-system/tests/test_sequential_queue_sessions.js (+129 -0, 129 lines)
- harness/task-system/tests/test_shared_queue_session.js (+1 -1, 156 lines)
- tools/watch-harness-bugs.cjs (+3 -2, 82 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js ../tools/harness-bug-watcher.test.cjs ../tools/deploy-harness-selftest.cjs -> 354 passed and 2 history cases skipped; node --test task-system/tests/test_install_version.js in bundle checkout -> 2 passed; node tools/validate.cjs -> 21 passed`
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_sequential_queue_sessions.js::two sequential plans share one live page, keep old receipts and run new items in rank order, harness/task-system/tests/test_sequential_queue_sessions.js::starting the planner after a finished session archives its page once before the next plan
- new duplicate blocks: 0
- complexity share (functions over 10): 0.46 (was 0.47)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 355 words
- repo structure, begin → now: code files 338 → 339; lines 48,111 → 48,286; median length 90 → 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,696; internal imports 356 → 358; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The tested fix branch awaits the dev release decision.
