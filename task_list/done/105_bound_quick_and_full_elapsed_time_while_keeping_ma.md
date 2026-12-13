---
id: "105"
title: Bound QUICK and FULL elapsed time while keeping matched coverage
status: done
session: 01a26bc8-f76b-7aa2-9e79-c3bf5f2e20f3
files:
  - follow-up/unification/matched/matrix.cjs
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/scorecard.cjs
  - follow-up/unification/matched/deadline.cjs
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/tests/comparison.test.cjs
  - follow-up/unification/tests/deadline.test.cjs
  - docs/benchmark-readiness.md
  - docs/benchmark-results.json
  - docs/testing-procedure.md
created: 2026-12-12
---
# Bound QUICK and FULL elapsed time while keeping matched coverage

## Goal

Fit QUICK below an hour and target 20 hours for FULL with a 24-hour ceiling including overhead.

## Plan

1. Select complete matched groups. 2. Enforce elapsed deadlines across restarts. 3. Exercise both schedules and deadline failures offline.

## Files

- docs/benchmark-readiness.md (+17 -8, 113 lines)
- docs/benchmark-results.json (+23 -12, 362 lines)
- docs/testing-procedure.md (+24 -24, 151 lines)
- follow-up/unification/matched/compare.cjs (+14 -4, 110 lines)
- follow-up/unification/matched/deadline.cjs (+43 -0, 43 lines)
- follow-up/unification/matched/live.cjs (+22 -7, 279 lines)
- follow-up/unification/matched/matrix.cjs (+22 -11, 78 lines)
- follow-up/unification/matched/scorecard.cjs (+13 -10, 173 lines)
- follow-up/unification/tests/comparison.test.cjs (+23 -17, 255 lines)
- follow-up/unification/tests/deadline.test.cjs (+73 -0, 73 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs quick -> offline passed in 24 s. Same command with full -> offline passed in 429 s, 83 of 84 benchmark checks passed and 0 failed. Both --dry and --simulate matched all 8 and 96 IDs, costs and elapsed budgets.`
- cost: 16 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/comparison.test.cjs::eight QUICK starts, time budget and first-arm order, follow-up/unification/tests/comparison.test.cjs::FULL has equal arms, matched public checkpoints, all queue controls and no future dependencies, follow-up/unification/tests/deadline.test.cjs::QUICK rejects over-budget additions before launch, follow-up/unification/tests/deadline.test.cjs::expired partial reports keep missing cases unmeasured, follow-up/unification/tests/deadline.test.cjs::a resumed campaign keeps the original deadline, even across preflight failures, follow-up/unification/tests/deadline.test.cjs::deadline interrupts a blocked synchronous command in a disposable process
- new duplicate blocks: 0
- complexity share (functions over 10): 0.7 (was 0.72)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 1125 words
- repo structure, begin → now: code files 475 → 477; lines 63,577 → 63,738; median length 94 → 93; 90th percentile length 264 → 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 719 → 728; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 34 files)

## Left over

One historical Codex version was unavailable. Live timing needs an approved pilot. The 96-case sample omits repeats and 18 public checkpoints.
