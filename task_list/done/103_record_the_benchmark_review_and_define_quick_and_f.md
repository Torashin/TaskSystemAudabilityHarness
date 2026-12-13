---
id: "103"
title: Record the benchmark review and define quick and full comparisons
status: done
session: 01a26bb7-e3ba-7021-8bd3-5c2ef6373a38
files:
  - README.md
  - docs/qualification.md
  - docs/testing-procedure.md
  - docs/current-harness-comparison.md
created: 2026-12-12
---
# Record the benchmark review and define quick and full comparisons

## Goal

Give incremental changes and release reviews a fair comparison across ordinary coding and queue work.

## Plan

1. Reconcile the review with the evidence and preserve the frozen plan. 2. Define matched tests, costs, scoring and decision rules. 3. Check links, trial counts and the existing pin.

## Files

- README.md (+2 -2, 556 lines)
- docs/current-harness-comparison.md (+4 -2, 53 lines)
- docs/qualification.md (+44 -28, 68 lines)
- docs/testing-procedure.md (+151 -0, 151 lines)

## Checked

- `node --test harness/task-system/tests/test_fast_scenarios.js -> both tests passed on candidate and deployed. node harness/tools/validate.cjs -> 21 passed. Node documentation checks -> 46 local links resolved, 8 quick cases and 516 full cases verified. git diff --check -> clean. pin.verify() -> 181 inputs matched.`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 2749 words: same-opening "the", bold-labels "4 items", bold-labels "6 items", bold-labels "6 items", bold-labels "5 items"
- repo structure, begin → now: code files 460; lines 61,599; median length 92; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 652; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

The new live schedules are proposed. Restore the Codex host and WSL grader, implement the scoring and controller changes, then calibrate before live trials. No model trials were launched.
