---
id: "116"
title: Investigate the frozen harness comparison and design the next evaluation
status: done
session: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
files:
  - README.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/cases.md
  - docs/harness-investigation/metrics.md
  - docs/harness-investigation/mechanisms.md
  - docs/harness-investigation/research.md
  - docs/harness-investigation/design.md
  - docs/harness-investigation/evaluation.md
  - docs/harness-investigation/audit.md
  - docs/harness-investigation/coding.md
  - docs/harness-investigation/coordination.md
  - docs/harness-investigation/queue.md
  - private/investigation-116/field-notes.md
  - docs/current-harness-comparison.md
  - docs/qualification.md
  - docs/benchmark-plan.md
created: 2026-12-13
---
# Investigate the frozen harness comparison and design the next evaluation

## Goal

Explain delivery, evidence quality and cost using 52 retained cases and public research

## Plan

1. Check archives, frozen changes and scores. 2. Trace each pair and test explanations. 3. Review outside evidence and design changes and tests. 4. Check the report and links.

## Files

- README.md (+2 -0, 572 lines)
- docs/benchmark-plan.md (+2 -0, 210 lines)
- docs/current-harness-comparison.md (+1 -1, 53 lines)
- docs/harness-investigation/README.md (+48 -0, 48 lines)
- docs/harness-investigation/audit.md (+68 -0, 68 lines)
- docs/harness-investigation/cases.md (+46 -0, 46 lines)
- docs/harness-investigation/coding.md (+182 -0, 182 lines)
- docs/harness-investigation/coordination.md (+141 -0, 141 lines)
- docs/harness-investigation/design.md (+110 -0, 110 lines)
- docs/harness-investigation/evaluation.md (+85 -0, 85 lines)
- docs/harness-investigation/mechanisms.md (+63 -0, 63 lines)
- docs/harness-investigation/metrics.md (+108 -0, 108 lines)
- docs/harness-investigation/queue.md (+158 -0, 158 lines)
- docs/harness-investigation/research.md (+47 -0, 47 lines)
- docs/qualification.md (+1 -1, 70 lines)

## Checked

- `node tools/audit-matched.cjs coordination112b -> 52 receipts, 89 sessions, minimum 79980651 tokens. Independent archive reads checked 185 prompts, 52 Git trees, 48 committed results, 13 reader answers and 394 differences. Node score replay matched 38 comparisons and hold. Python link check resolved 153 local references.`
- cost: 29 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 23 in 20390 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", same-opening "a"
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Keep coordination112b closed at 52 of 76. No live runs or product edits. Private field references remain local. Publication and Git cleanup follow separately.
