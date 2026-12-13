---
id: "108"
title: Run the three way QUICK pilot and publish the primary result
status: done
session: 01a26c08-7221-7b70-a19d-f123dc76c732
files:
  - README.md
  - docs/benchmark-plan.md
  - docs/benchmark-results.json
  - docs/benchmark-readiness.md
  - docs/qualification.md
  - docs/testing-procedure.md
  - docs/current-harness-comparison.md
  - docs/quick-pilot.md
  - kept-data/MANIFEST.md
  - kept-data/matched-quick108a
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/matrix.cjs
  - follow-up/unification/matched/stock.cjs
  - follow-up/unification/matched/scorecard.cjs
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/tests/stock.test.cjs
  - follow-up/unification/matched/runtime.cjs
  - follow-up/unification/matched/preflight.cjs
  - follow-up/unification/matched/queue-use.cjs
  - follow-up/unification/matched/evidence.cjs
  - kept-data/quick108a-runner.zip
  - follow-up/unification/tests/queue-use.test.cjs
  - follow-up/unification/tests/readiness.test.cjs
created: 2026-12-12
---
# Run the three way QUICK pilot and publish the primary result

## Goal

Compare stock, candidate and deployed under the approved QUICK caps and distinguish current results from stale evidence.

## Plan

1. Verify deployments and stage stock. 2. Test matched grading and budget limits. 3. Run both providers and review raw receipts. 4. Publish the primary result and mark historical comparisons stale.

## Files

- README.md (+3 -1, 558 lines)
- docs/benchmark-plan.md (+9 -4, 147 lines)
- docs/benchmark-readiness.md (+6 -9, 138 lines)
- docs/benchmark-results.json (+544 -356, 574 lines)
- docs/current-harness-comparison.md (+1 -1, 53 lines)
- docs/qualification.md (+1 -1, 70 lines)
- docs/quick-pilot.md (+49 -0, 49 lines)
- docs/testing-procedure.md (+13 -1, 171 lines)
- follow-up/unification/matched/compare.cjs (+6 -3, 120 lines)
- follow-up/unification/matched/evidence.cjs (+6 -1, 160 lines)
- follow-up/unification/matched/live.cjs (+5 -2, 339 lines)
- follow-up/unification/matched/matrix.cjs (+6 -4, 80 lines)
- follow-up/unification/matched/preflight.cjs (+19 -2, 135 lines)
- follow-up/unification/matched/queue-use.cjs (+1 -1, 49 lines)
- follow-up/unification/matched/runtime.cjs (+22 -3, 110 lines)
- follow-up/unification/matched/scorecard.cjs (+7 -1, 232 lines)
- follow-up/unification/matched/stock.cjs (+61 -0, 61 lines)
- follow-up/unification/matched/workloads.cjs (+15 -4, 306 lines)
- follow-up/unification/tests/queue-use.test.cjs (+5 -0, 36 lines)
- follow-up/unification/tests/readiness.test.cjs (+7 -1, 127 lines)
- follow-up/unification/tests/stock.test.cjs (+64 -0, 64 lines)
- kept-data/MANIFEST.md (+60 -0, 166 lines)
- kept-data/matched-quick108a/clock.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-deployed.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-deployed.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-deployed.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-stock.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-stock.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-claude-queue-stock.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-deployed.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-deployed.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-deployed.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-stock.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-stock.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-ordinary-stock.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-deployed.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-deployed.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-deployed.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-stock.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-stock.start.json (+1 -0, 1 lines)
- kept-data/matched-quick108a/median-1-1-codex-queue-stock.tar (+0 -0, 0 lines)
- kept-data/matched-quick108a/plan.json (+1 -0, 1 lines)
- kept-data/quick108a-runner.zip (+0 -0, 0 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs quick --stock --live --name quick108a (arguments in retained plan) -> stopped at 9/12 on an incomplete timeout meter. Nine archived grades replayed and report --name quick108a matched both original files. All 12 published rows verified. node --test follow-up/unification/tests/*.cjs -> 110 passed, one historical skip. Preflight passed and simulations completed 12, 8 and 96 cases.`
- cost: 25 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/queue-use.test.cjs::Codex quotes Windows paths with doubled separators in command receipts, follow-up/unification/tests/stock.test.cjs::QUICK stock includes three matched arms inside the original caps, follow-up/unification/tests/stock.test.cjs::stock startup profiles have no installed hooks or user skills, follow-up/unification/tests/stock.test.cjs::both installed Codex profiles can invoke the documented queue command, follow-up/unification/tests/stock.test.cjs::stock queue needs saved order, committed result and unclaimed successor
- new duplicate blocks: 0
- complexity share (functions over 10): 0.71 (was 0.69)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 2087 words
- repo structure, begin → now: code files 483 → 485; lines 64,436 → 64,638; median length 94; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 750 → 764; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 37 files)

## Left over

Primary result is partial. Deployed Codex had a runner path issue. Three Claude ordinary cases never started. Post-pilot fixes have offline evidence only. Hold FULL and promotion. A new paid pilot needs approval.
