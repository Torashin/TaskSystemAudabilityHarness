---
id: "104"
title: Repair and calibrate matched benchmark comparisons
status: done
session: 01a26bc8-f76b-7aa2-9e79-c3bf5f2e20f3
files:
  - follow-up/unification/compare.cjs
  - follow-up/unification/matrix.cjs
  - follow-up/unification/scorecard.cjs
  - follow-up/unification/preflight.cjs
  - follow-up/unification/controls.cjs
  - follow-up/unification/workloads.cjs
  - follow-up/unification/live.cjs
  - follow-up/unification/replay.cjs
  - follow-up/unification/tests/comparison.test.cjs
  - docs/benchmark-readiness.md
  - follow-up/unification/environment.json
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/matrix.cjs
  - follow-up/unification/matched/scorecard.cjs
  - follow-up/unification/matched/preflight.cjs
  - follow-up/unification/matched/controls.cjs
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/replay.cjs
  - follow-up/unification/matched/public.py
  - follow-up/unification/matched/environment.json
  - follow-up/unification/matched/evidence.cjs
  - follow-up/unification/tests/codex-setup.test.cjs
  - follow-up/unification/matched/runtime.cjs
  - follow-up/unification/tests/controls.test.cjs
  - docs/benchmark-results.json
  - follow-up/unification/matched/queue-use.cjs
  - follow-up/unification/tests/queue-use.test.cjs
created: 2026-12-12
---
# Repair and calibrate matched benchmark comparisons

## Goal

Measure both workflows fairly on pinned builds without live trials.

## Plan

1. Audit receipts and runtime dependencies. 2. Build matched schedules and evidence checks. 3. Replay December and calibrate both schedules offline.

## Files

- docs/benchmark-readiness.md (+104 -0, 104 lines)
- docs/benchmark-results.json (+351 -0, 351 lines)
- follow-up/unification/matched/compare.cjs (+100 -0, 100 lines)
- follow-up/unification/matched/controls.cjs (+136 -0, 136 lines)
- follow-up/unification/matched/environment.json (+27 -0, 27 lines)
- follow-up/unification/matched/evidence.cjs (+128 -0, 128 lines)
- follow-up/unification/matched/live.cjs (+264 -0, 264 lines)
- follow-up/unification/matched/matrix.cjs (+67 -0, 67 lines)
- follow-up/unification/matched/preflight.cjs (+114 -0, 114 lines)
- follow-up/unification/matched/public.py (+93 -0, 93 lines)
- follow-up/unification/matched/queue-use.cjs (+43 -0, 43 lines)
- follow-up/unification/matched/replay.cjs (+103 -0, 103 lines)
- follow-up/unification/matched/runtime.cjs (+91 -0, 91 lines)
- follow-up/unification/matched/scorecard.cjs (+170 -0, 170 lines)
- follow-up/unification/matched/workloads.cjs (+247 -0, 247 lines)
- follow-up/unification/tests/codex-setup.test.cjs (+16 -0, 68 lines)
- follow-up/unification/tests/comparison.test.cjs (+249 -0, 249 lines)
- follow-up/unification/tests/controls.test.cjs (+126 -0, 126 lines)
- follow-up/unification/tests/queue-use.test.cjs (+31 -0, 31 lines)

## Checked

- `node --test follow-up/unification/tests/*.cjs -> 77 passed, 0 failed of 78. node follow-up/unification/matched/compare.cjs full -> preflight and three branch suites passed. Simulated 8 and 516 cases. Matched 26 public controls and all 19 DAG regrades. Extra owner controls passed 1 of 19 on dev and 19 of 19 on candidate.`
- cost: 37 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/codex-setup.test.cjs::matched Codex inventory verifies all three Git trees in separate homes, follow-up/unification/tests/comparison.test.cjs::eight QUICK starts, optional controls and first-arm order, follow-up/unification/tests/comparison.test.cjs::FULL has six equal arms, eight DAG starts per mode, 21 public checkpoints and no future dependencies, follow-up/unification/tests/comparison.test.cjs::losses, missing evidence, incomplete roles, measured timeouts and unreached controls give different outcomes, follow-up/unification/tests/comparison.test.cjs::3/3 evidence cannot beat 15/15 with a cheaper meter, follow-up/unification/tests/comparison.test.cjs::native meters reconcile, preserve cache components and count a resumed session once, follow-up/unification/tests/comparison.test.cjs::starts without receipts stay interrupted and reserve spend on resume, follow-up/unification/tests/comparison.test.cjs::order, checked record and successor need observable evidence, and 6 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.61 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 3 in 1711 words: same-opening "a", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 460 → 475; lines 61,599 → 63,577; median length 92 → 94; 90th percentile length 269 → 264; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 652 → 719; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 34 files)

## Left over

One historical test skipped because Codex 26.1123.101703 is absent. No live trials. Pilot needs approval to verify meters and resume. Independent fixture review remains before FULL.
