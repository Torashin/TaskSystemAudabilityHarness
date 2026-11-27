---
id: "56"
title: Prepare the next coding and queue tests offline
status: done
session: 01a21d67-a711-7783-b501-b94f6e92a124
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-hold.js
  - harness/task-system/board-context.js
  - harness/task-system/lean.js
  - harness/task-system/session-view.js
  - harness/task-system/tests/test_queue_hold.js
  - follow-up/study-007/coding.cjs
  - follow-up/study-007/coding-profile.cjs
  - follow-up/study-007/runner.patch
  - follow-up/study-007/readiness.test.cjs
  - follow-up/study-007/trials.json
  - follow-up/study-007/results/readiness.json
  - follow-up/study-007/README.md
  - PLAN.md
  - follow-up/study-007/fixtures/**
  - follow-up/study-007/fixtures.test.cjs
  - follow-up/study-007/endurance.json
  - harness/task-system/session-page.js
  - harness/skills/experiment-queue/SKILL.md
  - follow-up/study-007/campaign.cjs
  - follow-up/study-007/probe.cjs
  - follow-up/study-007/profile.test.cjs
  - harness/scripts/hooks/lean-session-note.js
  - harness/scripts/hooks/board-changes.js
  - harness/task-system/tests/test_board_context.js
  - harness/tools/validate.cjs
  - follow-up/study-007/hold-replay.cjs
  - follow-up/study-007/results/hold-replay.json
  - harness/task-system/tests/test_install_version.js
  - follow-up/study-007/test-scratch.cjs
  - follow-up/study-007/.gitattributes
created: 2026-11-27
---
# Prepare the next coding and queue tests offline

## Goal

Make the next 12 coding cases launchable and verify the queue pause and later test inputs before James releases any model work.

## Plan

1. Repair and replay the paused candidate with peer claims intact. 2. Connect both pinned profiles to the frozen coding runner and check the controls and meters offline. 3. Freeze the later queue inputs, rehearse, and record the release point.

## Files

- PLAN.md (+3 -3, 41 lines)
- docs/current-harness-comparison.md (+39 -0, 39 lines)
- follow-up/study-007/.gitattributes (+4 -0, 4 lines)
- follow-up/study-007/README.md (+54 -0, 54 lines)
- follow-up/study-007/campaign.cjs (+30 -0, 30 lines)
- follow-up/study-007/coding-profile.cjs (+87 -0, 87 lines)
- follow-up/study-007/coding.cjs (+184 -0, 184 lines)
- follow-up/study-007/endurance.json (+82 -0, 82 lines)
- follow-up/study-007/fixtures.test.cjs (+151 -0, 151 lines)
- follow-up/study-007/fixtures/audit-backlog.md (+12 -0, 12 lines)
- follow-up/study-007/fixtures/coding/report.cjs (+10 -0, 10 lines)
- follow-up/study-007/fixtures/coding/usage.cjs (+7 -0, 7 lines)
- follow-up/study-007/fixtures/coding/usage.test.cjs (+11 -0, 11 lines)
- follow-up/study-007/fixtures/corpus.cjs (+86 -0, 86 lines)
- follow-up/study-007/fixtures/grade.cjs (+89 -0, 89 lines)
- follow-up/study-007/fixtures/reference.cjs (+19 -0, 19 lines)
- follow-up/study-007/hold-replay.cjs (+117 -0, 117 lines)
- follow-up/study-007/probe.cjs (+201 -0, 201 lines)
- follow-up/study-007/profile.test.cjs (+271 -0, 271 lines)
- follow-up/study-007/readiness.test.cjs (+72 -0, 72 lines)
- follow-up/study-007/results/hold-replay.json (+125 -0, 125 lines)
- follow-up/study-007/results/readiness.json (+562 -0, 562 lines)
- follow-up/study-007/runner.patch (+134 -0, 134 lines)
- follow-up/study-007/test-scratch.cjs (+17 -0, 17 lines)
- follow-up/study-007/trials.json (+13 -0, 13 lines)
- harness/task-system/tests/test_install_version.js (+2 -1, 129 lines)

## Checked

- `node follow-up/study-007/coding.cjs prepare -> candidate 18a9068, stock and the private CSV grader passed. Both native ECC hooks exited 66. Fresh staging matched all 43 frozen inputs and the release digest. Only six candidate cases were eligible, at 5.30 dollars. node follow-up/study-007/hold-replay.cjs -> preserved 15 peer claims and 54 result rows in both modes. node --test on the three Study 7 test files -> 20 passed. In a tagged disposable install, node --test on the task and hook suites -> 325 passed with zero skips. node tools/validate.cjs -> 23 passed. The pre-existing comparison draft belongs to earlier work.`
- cost: 33 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.66 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1911 words: same-opening "the", same-opening "the"
- repo structure, last commit → now: code files 315 → 330; lines 45,867 → 47,220; median length 94 → 92; 90th percentile length 309 → 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 328 → 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Owner release for six candidate coding cases. Pure ECC needs its two shipped startup hooks working in the frozen Windows environment. Later coding handover and endurance drivers need wiring and rehearsal. Live Codex context delivery, whole-job token savings and the final defaults remain open.
