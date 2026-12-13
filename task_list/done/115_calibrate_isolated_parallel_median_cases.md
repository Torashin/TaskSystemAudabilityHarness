---
id: "115"
title: Calibrate isolated parallel median cases
status: done
session: 01a2711e-ba20-74f2-8975-7e4fcf25a915
files:
  - follow-up/unification/matched/matrix.cjs
  - follow-up/unification/matched/deadline.cjs
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/parallel.cjs
  - follow-up/unification/matched/calibration.cjs
  - follow-up/unification/matched/resources.cjs
  - follow-up/unification/matched/dashboard.cjs
  - follow-up/unification/matched/runtime.cjs
  - follow-up/unification/matched/preflight.cjs
  - follow-up/unification/tests/calibration.test.cjs
  - tools/audit-matched.cjs
  - tools/benchmark-viewer/snapshot.cjs
  - tools/benchmark-viewer/public/app.js
  - docs/benchmark-plan.md
  - docs/benchmark-recovery.md
  - docs/parallel115a.md
  - kept-data/MANIFEST.md
  - follow-up/unification/matched/scorecard.cjs
  - tools/benchmark-viewer/catalog.cjs
  - tools/benchmark-viewer/public/views.js
  - tools/benchmark-viewer/tests/browser.cjs
  - follow-up/unification/tests/parallel.test.cjs
  - follow-up/unification/matched/workloads.cjs
  - tools/benchmark-viewer/query.cjs
  - tools/benchmark-viewer/tests/server.test.cjs
created: 2026-12-13
---
# Calibrate isolated parallel median cases

## Goal

Find the fastest trustworthy tested width without changing either product.

## Plan

1. Freeze products and test isolation, admission and recovery. 2. Review and push scoped changes. 3. Run only qualified stages and audit receipts.

## Files

- docs/benchmark-plan.md (+2 -0, 208 lines)
- docs/benchmark-recovery.md (+21 -0, 51 lines)
- docs/benchmarks/parallel115a/dashboard.md (+57 -0, 57 lines)
- docs/benchmarks/parallel115a/recovery.md (+41 -0, 41 lines)
- docs/benchmarks/parallel115a/report.md (+74 -0, 74 lines)
- docs/benchmarks/parallel115a/scorecard.json (+1606 -0, 1606 lines)
- docs/parallel115a.md (+72 -0, 72 lines)
- follow-up/unification/matched/calibration.cjs (+68 -0, 68 lines)
- follow-up/unification/matched/compare.cjs (+34 -8, 233 lines)
- follow-up/unification/matched/dashboard.cjs (+12 -5, 111 lines)
- follow-up/unification/matched/deadline.cjs (+6 -0, 49 lines)
- follow-up/unification/matched/live.cjs (+59 -27, 486 lines)
- follow-up/unification/matched/matrix.cjs (+19 -5, 100 lines)
- follow-up/unification/matched/parallel.cjs (+40 -5, 114 lines)
- follow-up/unification/matched/preflight.cjs (+28 -4, 159 lines)
- follow-up/unification/matched/resources.cjs (+92 -0, 92 lines)
- follow-up/unification/matched/runtime.cjs (+1 -12, 99 lines)
- follow-up/unification/matched/scorecard.cjs (+4 -2, 285 lines)
- follow-up/unification/matched/workloads.cjs (+9 -5, 342 lines)
- follow-up/unification/tests/calibration.test.cjs (+157 -0, 157 lines)
- kept-data/MANIFEST.md (+34 -0, 868 lines)
- kept-data/matched-parallel115a/admission-1797195612956.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/admission-1797195746645.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/checks-1797195286967.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/checks-1797195480524.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/clock.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/closed.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/load-1.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.outcome.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.start.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.tar (+0 -0, 0 lines)
- kept-data/matched-parallel115a/plan.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/preflight-1797195480524.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/review-1.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/stop.json (+1 -0, 1 lines)
- kept-data/matched-parallel115a/stress-1797195480524.json (+1 -0, 1 lines)
- kept-data/matched-stress115a/offline-060ae50a03a1ada95ba63e4aa23a5e73fc33a4084e0f25a35a68ff43ca933044.json (+1 -0, 1 lines)
- tools/audit-matched.cjs (+31 -8, 332 lines)
- tools/benchmark-viewer/catalog.cjs (+3 -2, 74 lines)
- tools/benchmark-viewer/public/views.js (+1 -1, 175 lines)
- tools/benchmark-viewer/query.cjs (+1 -1, 89 lines)
- tools/benchmark-viewer/snapshot.cjs (+4 -2, 124 lines)
- tools/benchmark-viewer/tests/browser.cjs (+3 -0, 125 lines)
- tools/benchmark-viewer/tests/server.test.cjs (+17 -0, 169 lines)

## Checked

- `node --test --test-concurrency=4 follow-up/unification/tests/*.cjs tools/benchmark-viewer/tests/*.test.cjs -> 169 passed, 1 historical skip. 30 closure checks and Chromium passed. node tools/audit-matched.cjs parallel115a -> 1 session, 7 checks, 1 accepted, 209311 tokens. All 4 coordination112b closure hashes matched.`
- cost: 28 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/calibration.test.cjs::fixed calibration and products, stage limits and schedule, follow-up/unification/tests/calibration.test.cjs::four-way overlap requires all participants and excludes partial windows, follow-up/unification/tests/calibration.test.cjs::project stress and later peaks with CPU, RAM and archive margins, follow-up/unification/tests/calibration.test.cjs::all FULL dependencies use matching history and propagate a blocked predecessor, follow-up/unification/tests/calibration.test.cjs::rate limit, overage and absent charge prevent the next launch, tools/benchmark-viewer/tests/server.test.cjs::four-way calibration stays separate from the primary results
- new duplicate blocks: 0
- complexity share (functions over 10): 0.73 (was 0.74)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 2086 words: same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 518 → 521; lines 68,774 → 69,276; median length 94; 90th percentile length 269 → 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 857 → 884; import cycles 6 → 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

RAM projection left 1.848 GiB before case 2. Pilot closed with 11 unattempted. No live speed comparison. Keep serial execution. First preflight error was truncated. The single resume kept the original clock.
