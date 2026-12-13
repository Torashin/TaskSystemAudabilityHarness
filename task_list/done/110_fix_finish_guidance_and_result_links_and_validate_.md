---
id: "110"
title: Fix finish guidance and result links and validate the first FULL problem
status: done
session: 01a26c08-7221-7b70-a19d-f123dc76c732
files:
  - harness/task-system/job-brief.js
  - harness/task-system/lean.js
  - harness/task-system/queue-flow.js
  - harness/task-system/queue-flow-view.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_queue_flow.js
  - harness/task-system/tests/test_variant_savings.js
  - harness/task-system/tests/test_queue_guide.js
  - harness/skills/experiment-queue/SKILL.md
  - follow-up/unification/matched/evidence.cjs
  - follow-up/unification/tests/readiness.test.cjs
  - docs/benchmark-plan.md
  - docs/benchmark-results.json
  - docs/benchmark-readiness.md
  - docs/quick-pilot.md
  - docs/quick109a.md
  - docs/benchmark-results-109.json
  - docs/candidate-review.md
  - docs/testing-procedure.md
  - README.md
  - kept-data/MANIFEST.md
  - kept-data/matched-median110a
  - kept-data/median110a-runner.zip
created: 2026-12-12
---
# Fix finish guidance and result links and validate the first FULL problem

## Goal

Check a pinned candidate against deployed on the first FULL problem before a wider run.

## Plan

1. Reproduce command, link and handoff issues. 2. Repair the candidate and test in isolation. 3. Run median on the two builds. 4. Replay evidence, review usage and decide readiness.

## Files

- README.md (+1 -1, 558 lines)
- docs/benchmark-plan.md (+8 -4, 152 lines)
- docs/benchmark-readiness.md (+2 -2, 138 lines)
- docs/benchmark-results-109.json (+356 -0, 356 lines)
- docs/benchmark-results.json (+112 -88, 380 lines)
- docs/candidate-review.md (+15 -15, 53 lines)
- docs/quick-pilot.md (+37 -33, 59 lines)
- docs/quick109a.md (+55 -0, 55 lines)
- docs/testing-procedure.md (+6 -0, 191 lines)
- follow-up/unification/matched/evidence.cjs (+8 -7, 161 lines)
- follow-up/unification/tests/readiness.test.cjs (+16 -0, 143 lines)
- harness/skills/experiment-queue/SKILL.md (+11 -1, 38 lines)
- harness/task-system/job-brief.js (+12 -3, 49 lines)
- harness/task-system/lean.js (+5 -1, 427 lines)
- harness/task-system/queue-flow-view.js (+3 -1, 174 lines)
- harness/task-system/queue-flow.js (+3 -3, 154 lines)
- harness/task-system/tests/test_queue_flow.js (+26 -0, 139 lines)
- harness/task-system/tests/test_queue_guide.js (+2 -0, 17 lines)
- harness/task-system/tests/test_variant_savings.js (+2 -1, 189 lines)
- harness/task-system/tests/test_verified_check.js (+16 -1, 133 lines)
- kept-data/MANIFEST.md (+54 -0, 274 lines)
- kept-data/matched-median110a/clock.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-base.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-base.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-base.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-base.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-base.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-base.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-claude-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-base.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-base.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-base.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-base.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-base.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-base.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-median110a/median-1-1-codex-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-median110a/plan.json (+1 -0, 1 lines)
- kept-data/median110a-runner.zip (+0 -0, 0 lines)

## Checked

- `node tools/render.cjs in candidate harness and node harness/tools/validate.cjs -> 21 checks passed. Staged candidate suite -> 442 passed, 2 history skips. node --test follow-up/unification/tests/*.cjs -> 111 passed, 1 history skip. node follow-up/unification/matched/compare.cjs quick --live --name median110a (exact command in retained plan) -> 8 accepted in 16 min 11 s. Replayed all grades and verified reports, tokens and links. Simulations 8/96.`
- cost: 24 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/readiness.test.cjs::an unrelated negative statement does not change the next item, harness/task-system/tests/test_queue_flow.js::a saved summary stays visible when its file is replaced, missing or unverified, harness/task-system/tests/test_verified_check.js::the coding example commits the finding and sends only test arguments to the program
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.51)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 4 in 2512 words: same-opening "the", same-opening "the", same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 485; lines 64,639 → 64,715; median length 94; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 764; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 37 files)

## Left over

Keep deployed unchanged. Candidate code commit c91e00a. Live and replay decisions both hold. The replay corrected two Claude handoffs. All coding scores reached the maximum. No other FULL workload or stock /goal run was launched.
