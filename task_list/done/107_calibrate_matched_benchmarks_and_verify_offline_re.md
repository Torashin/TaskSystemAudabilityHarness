---
id: "107"
title: Calibrate matched benchmarks and verify offline readiness
status: done
session: 01a26c08-7221-7b70-a19d-f123dc76c732
files:
  - docs/benchmark-plan.md
  - docs/benchmark-readiness.md
  - docs/testing-procedure.md
  - docs/benchmark-results.json
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/scorecard.cjs
  - follow-up/unification/matched/evidence.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/matched/controls.cjs
  - follow-up/unification/matched/queue-use.cjs
  - follow-up/unification/matched/planning.cjs
  - follow-up/unification/matched/preflight.cjs
  - follow-up/unification/matched/public.py
  - follow-up/unification/matched/runtime.cjs
  - follow-up/unification/tests/readiness.test.cjs
  - follow-up/unification/tests/planning.test.cjs
  - follow-up/unification/tests/safety.test.cjs
  - kept-data/MANIFEST.md
  - kept-data/matched-test/clock.json
  - kept-data/matched-test/plan.json
  - kept-data/benchmark-107/quick.json
  - kept-data/benchmark-107/full.json
  - kept-data/benchmark-107/controls.txt
  - kept-data/benchmark-107/replay.json
  - kept-data/benchmark-107/quick.zip
  - kept-data/benchmark-107/full.zip
  - kept-data/benchmark-107/offline.zip
  - tools/check-matched.cjs
  - follow-up/unification/tests/reports.test.cjs
  - kept-data/benchmark-107/december.zip
created: 2026-12-12
---
# Calibrate matched benchmarks and verify offline readiness

## Goal

Qualify scoring, execution and reporting before an approved live comparison.

## Plan

1. Verify current pins and contracts. 2. Test and repair grading and planning telemetry. 3. Prove safe recovery. 4. Rehearse schedules and replay historical grades. 5. Record the pilot decision without launching models.

## Files

- docs/benchmark-plan.md (+6 -6, 142 lines)
- docs/benchmark-readiness.md (+34 -8, 141 lines)
- docs/benchmark-results.json (+28 -4, 386 lines)
- docs/testing-procedure.md (+10 -2, 159 lines)
- follow-up/unification/matched/compare.cjs (+12 -5, 117 lines)
- follow-up/unification/matched/controls.cjs (+10 -7, 139 lines)
- follow-up/unification/matched/evidence.cjs (+39 -12, 155 lines)
- follow-up/unification/matched/live.cjs (+91 -34, 336 lines)
- follow-up/unification/matched/planning.cjs (+101 -0, 101 lines)
- follow-up/unification/matched/preflight.cjs (+5 -1, 118 lines)
- follow-up/unification/matched/queue-use.cjs (+9 -3, 49 lines)
- follow-up/unification/matched/scorecard.cjs (+66 -13, 226 lines)
- follow-up/unification/matched/workloads.cjs (+71 -23, 295 lines)
- follow-up/unification/tests/planning.test.cjs (+56 -0, 56 lines)
- follow-up/unification/tests/readiness.test.cjs (+121 -0, 121 lines)
- follow-up/unification/tests/reports.test.cjs (+16 -0, 16 lines)
- follow-up/unification/tests/safety.test.cjs (+100 -0, 100 lines)
- kept-data/MANIFEST.md (+14 -0, 106 lines)
- kept-data/benchmark-107/december.zip (+0 -0, 0 lines)
- kept-data/benchmark-107/full.zip (+0 -0, 0 lines)
- kept-data/benchmark-107/offline.zip (+0 -0, 0 lines)
- kept-data/benchmark-107/quick.zip (+0 -0, 0 lines)
- kept-data/matched-test/clock.json (+1 -0, 1 lines)
- kept-data/matched-test/plan.json (+1 -0, 1 lines)
- tools/check-matched.cjs (+99 -0, 99 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs full -> 105 benchmark passes, one historical skip, zero failures. Staged suites passed 348, 394, 440. Six history tests passed separately. QUICK passed. Controls matched 26 and replay matched 19. node tools/check-matched.cjs -> 8 and 96 simulated cases verified. Owner target exited 1 with dev 1/19 and candidate 19/19.`
- cost: 22 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/planning.test.cjs::plan headings and missing decision rules earn no matching credit, follow-up/unification/tests/planning.test.cjs::failed requests, listings and missing results do not count as successful reads, follow-up/unification/tests/readiness.test.cjs::continuation reads its own earlier regrade even after a low official score, follow-up/unification/tests/readiness.test.cjs::missing current Codex binary stops dependency checks, follow-up/unification/tests/readiness.test.cjs::a missing group cannot pass QUICK and sessions cannot cross cases, follow-up/unification/tests/readiness.test.cjs::overhead requires equal delivery and complete evidence in both modes, follow-up/unification/tests/readiness.test.cjs::meter components cannot be swapped even when totals agree, follow-up/unification/tests/readiness.test.cjs::a quoted check, masked failure or fractional pass is not execution evidence, and 12 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.71 (was 0.7)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 656 words: same-opening "the"
- repo structure, begin → now: code files 477 → 483; lines 63,738 → 64,436; median length 93 → 94; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 728 → 750; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 35 files)

## Left over

Await owner approval for QUICK. Live startup, usage and elapsed time remain unknown. FULL needs separate approval and independent holdout review. Two offline matched-test metadata files remain indexed after the initial isolation test. No live starts.
