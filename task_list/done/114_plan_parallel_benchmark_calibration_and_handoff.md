---
id: "114"
title: Plan parallel benchmark calibration and handoff
status: done
session: 01a26ee5-9a1c-72c2-b454-8ab36fc285c7
files:
  - docs/benchmark-plan.md
  - docs/parallel-benchmark-plan.md
created: 2026-12-13
---
# Plan parallel benchmark calibration and handoff

## Goal

Give the next session a bounded way to test concurrent cases without reopening the closed campaign.

## Plan

1. Check the scheduler, limits and existing tests. 2. Write a staged plan and execution prompt. 3. Verify the links, schedule and limits offline.

## Files

- docs/benchmark-plan.md (+2 -0, 206 lines)
- docs/parallel-benchmark-plan.md (+86 -0, 86 lines)

## Checked

- `Node assertions against matrix.cjs and deadline.cjs plus git diff --check -> 15 links verified, 12 proposed IDs in 7 rounds, 49 planned minutes, USD 2.52 total including USD 0.72 Codex. QUICK 8 and FULL 76 unchanged. Closure remains at 52.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 1419 words
- repo structure, begin → now: code files 518; lines 68,774; median length 94; 90th percentile length 269; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 857; import cycles 6; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 44 files)

## Left over

Planning only. Execution prompt covers implementation and one bounded calibration. No new model calls. A future FULL needs separate authorisation.
