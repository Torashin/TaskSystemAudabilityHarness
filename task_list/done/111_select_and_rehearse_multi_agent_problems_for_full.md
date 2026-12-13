---
id: "111"
title: Select and rehearse multi-agent problems for FULL
status: done
session: 01a26c08-7221-7b70-a19d-f123dc76c732
files:
  - docs/benchmark-plan.md
  - docs/testing-procedure.md
  - docs/benchmark-readiness.md
  - follow-up/unification/matched/matrix.cjs
  - follow-up/unification/matched/compare.cjs
  - follow-up/unification/matched/controls.cjs
  - follow-up/unification/matched/replication.cjs
  - follow-up/unification/matched/live.cjs
  - follow-up/unification/matched/scorecard.cjs
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/tests/controls.test.cjs
  - follow-up/unification/tests/comparison.test.cjs
  - follow-up/unification/tests/deadline.test.cjs
  - tools/check-matched.cjs
  - kept-data/MANIFEST.md
  - docs/benchmark-results.json
  - docs/quick-pilot.md
  - docs/median110a.md
  - docs/benchmark-results-110.json
  - README.md
  - docs/candidate-review.md
  - kept-data/replication111a-runner.zip
  - kept-data/benchmark-111.zip
  - kept-data/benchmark-111-post.zip
created: 2026-12-12
---
# Select and rehearse multi-agent problems for FULL

## Goal

Test whether two workers can produce a defensible joint result and show the evidence in the first FULL comparison.

## Plan

1. Select matched workloads and set limits. 2. Exercise both builds with scripted workers and reject misleading submissions. 3. Reconcile reports and run offline verification.

## Files

- README.md (+1 -1, 558 lines)
- docs/benchmark-plan.md (+21 -21, 152 lines)
- docs/benchmark-readiness.md (+41 -3, 176 lines)
- docs/benchmark-results-110.json (+380 -0, 380 lines)
- docs/benchmark-results.json (+237 -333, 284 lines)
- docs/candidate-review.md (+1 -1, 53 lines)
- docs/median110a.md (+61 -0, 61 lines)
- docs/quick-pilot.md (+38 -38, 59 lines)
- docs/testing-procedure.md (+29 -25, 195 lines)
- follow-up/unification/matched/compare.cjs (+5 -4, 121 lines)
- follow-up/unification/matched/controls.cjs (+48 -10, 177 lines)
- follow-up/unification/matched/live.cjs (+2 -1, 340 lines)
- follow-up/unification/matched/matrix.cjs (+22 -16, 86 lines)
- follow-up/unification/matched/replication.cjs (+83 -0, 83 lines)
- follow-up/unification/matched/scorecard.cjs (+53 -10, 275 lines)
- follow-up/unification/matched/workloads.cjs (+2 -2, 307 lines)
- follow-up/unification/tests/comparison.test.cjs (+41 -26, 270 lines)
- follow-up/unification/tests/controls.test.cjs (+90 -10, 206 lines)
- follow-up/unification/tests/deadline.test.cjs (+4 -1, 76 lines)
- kept-data/MANIFEST.md (+22 -0, 296 lines)
- kept-data/benchmark-111-post.zip (+0 -0, 0 lines)
- kept-data/benchmark-111.zip (+0 -0, 0 lines)
- kept-data/matched-replication111a/clock.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/plan.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-dev.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-dev.start.json (+1 -0, 1 lines)
- kept-data/matched-replication111a/replication-1-1-codex-queue-dev.tar (+0 -0, 0 lines)
- kept-data/replication111a-runner.zip (+0 -0, 0 lines)
- tools/check-matched.cjs (+18 -7, 110 lines)

## Checked

- `node --test --test-concurrency=6 follow-up/unification/tests/*.cjs -> 117 passed, one historical skip. node tools/check-matched.cjs -> 8, 2 and 76 cases. Official controls 26 and replay 19 matched. replication111a -> five sessions, six result hashes and 2606133 tokens verified. Four campaigns regenerated exactly.`
- cost: 40 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/comparison.test.cjs::first problem is exactly the opening FULL pair, follow-up/unification/tests/controls.test.cjs::one worker or one process cannot stand in for parallel experiments
- new duplicate blocks: 0
- complexity share (functions over 10): 0.73 (was 0.72)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 4 in 2843 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 485 → 486; lines 64,715 → 64,996; median length 94 → 93; 90th percentile length 269 → 270; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 764 → 770; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 37 files)

## Left over

Hold FULL and promotion. Dev took review. Candidate left a stale committed page. Correct the handover before seeking approval for a fresh pair. The revised runner is offline only. The unused maintenance task needs independent review. Stock Claude goal remains separate.
