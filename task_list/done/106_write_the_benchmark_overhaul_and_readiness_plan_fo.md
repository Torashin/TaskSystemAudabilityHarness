---
id: "106"
title: Write the benchmark overhaul and readiness plan for a fresh session
status: done
session: 01a26bc8-f76b-7aa2-9e79-c3bf5f2e20f3
files:
  - docs/benchmark-plan.md
  - docs/testing-procedure.md
  - docs/benchmark-readiness.md
  - docs/qualification.md
  - README.md
created: 2026-12-12
---
# Write the benchmark overhaul and readiness plan for a fresh session

## Goal

Make the next benchmark pass executable from the repository after a context reset.

## Plan

1. Reconcile current evidence and older reports. 2. Write a phased plan with tests, limits and completion criteria. 3. Verify links and planned counts against the runner.

## Files

- README.md (+1 -1, 556 lines)
- docs/benchmark-plan.md (+142 -0, 142 lines)
- docs/benchmark-readiness.md (+2 -0, 115 lines)
- docs/qualification.md (+3 -1, 70 lines)
- docs/testing-procedure.md (+1 -1, 151 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs quick --dry and full --dry -> 8 and 96 cases. Node score simulation matched comparison counts, limits and saved estimates. Verified 25 plan links and 4 incoming references.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 1548 words
- repo structure, begin → now: code files 477; lines 63,738; median length 93; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 728; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 34 files)

## Left over

The plan is ready to execute in this checkout. No live runs authorised.
