---
id: "109"
title: Run QUICK against deployed and review the candidate
status: done
session: 01a26c08-7221-7b70-a19d-f123dc76c732
files:
  - docs/benchmark-plan.md
  - docs/benchmark-readiness.md
  - docs/benchmark-results.json
  - docs/quick-pilot.md
  - docs/quick108a.md
  - docs/candidate-review.md
  - docs/testing-procedure.md
  - README.md
  - kept-data/MANIFEST.md
  - kept-data/matched-quick109a
  - kept-data/quick109a-runner.zip
  - follow-up/unification/matched/workloads.cjs
  - follow-up/unification/matched/stock.cjs
  - docs/qualification.md
  - docs/current-harness-comparison.md
  - docs/benchmark-results-108.json
created: 2026-12-12
---
# Run QUICK against deployed and review the candidate

## Goal

Measure candidate against dev on both clients and identify small improvements for clear writing and traceable experiments.

## Plan

1. Check the repaired runner and builds. 2. Run the paired pilot and validate its receipts. 3. Review candidate behaviour and code against the workflow notes. 4. Publish the findings and keep past results separate.

## Files

- README.md (+1 -1, 558 lines)
- docs/benchmark-plan.md (+7 -6, 148 lines)
- docs/benchmark-readiness.md (+3 -3, 138 lines)
- docs/benchmark-results-108.json (+574 -0, 574 lines)
- docs/benchmark-results.json (+318 -536, 356 lines)
- docs/candidate-review.md (+53 -0, 53 lines)
- docs/current-harness-comparison.md (+1 -1, 53 lines)
- docs/qualification.md (+1 -1, 70 lines)
- docs/quick-pilot.md (+38 -32, 55 lines)
- docs/quick108a.md (+49 -0, 49 lines)
- docs/testing-procedure.md (+16 -2, 185 lines)
- follow-up/unification/matched/stock.cjs (+2 -2, 61 lines)
- follow-up/unification/matched/workloads.cjs (+3 -2, 307 lines)
- kept-data/MANIFEST.md (+54 -0, 220 lines)
- kept-data/matched-quick109a/clock.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-base.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-base.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-base.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-base.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-base.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-base.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-claude-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-base.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-base.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-base.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-base.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-base.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-base.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-quick109a/median-1-1-codex-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-quick109a/plan.json (+1 -0, 1 lines)
- kept-data/quick109a-runner.zip (+0 -0, 0 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs quick --base dev --candidate candidate --live --name quick109a (full arguments in retained plan) -> 8 of 8 cases in 16 min 59 s. Replayed all eight archives and checked all usage components. report --name quick109a reproduced both files. node --test on stock, readiness, comparison and reports -> 34 passed. Disposable boards reproduced finish argument order and changed result links.`
- cost: 23 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.77 (was 0.77)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 3196 words: same-opening "the", same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 485; lines 64,638 → 64,639; median length 94; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 764; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 37 files)

## Left over

No product or installation edits. Hold promotion and FULL. Review the two proposed fixes and the handoff parser. Stock Claude Code /goal is proposed for the experiment comparison and has not been run.
