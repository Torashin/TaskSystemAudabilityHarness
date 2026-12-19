---
id: "134"
title: Add starting sets and a language picker to the wizard's skills step
status: done
session: 1d3ec17e-e37b-440f-a8b4-e9792321c5f1
files:
  - harness/tools/wizard-skills.cjs
  - harness/tools/wizard-skill-sets.cjs
  - harness/tools/skill-groups.cjs
  - harness/core/skill-groups.json
  - harness/task-system/tests/test_wizard.js
  - harness/README.md
  - README.md
created: 2026-12-19
---
# Add starting sets and a language picker to the wizard's skills step

## Goal

Add four starting sets and a language picker before the section list in the wizard's harness-skills step.

## Plan

1. Add sets and languages to skill-groups.json and loadGroups. 2. New wizard-skill-sets.cjs with the two screens, called from harnessSkills. 3. Tests and README. 4. Full suite and a dry run.

## Files

- README.md (+1 -1, 599 lines)
- harness/core/skill-groups.json (+170 -0, 375 lines)
- harness/task-system/tests/test_wizard.js (+64 -6, 221 lines)
- harness/tools/skill-groups.cjs (+12 -4, 33 lines)
- harness/tools/wizard-skill-sets.cjs (+44 -0, 44 lines)
- harness/tools/wizard-skills.cjs (+4 -1, 107 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 530 tests, 528 pass, 0 fail, 2 skipped` (no check named; accepted after one refusal)
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_wizard.js::sets and languages only name skills and sections that exist, harness/task-system/tests/test_wizard.js::Minimal keeps only the locked skills, harness/task-system/tests/test_wizard.js::the Coding set leaves out writing, media, business, logistics and research, harness/task-system/tests/test_wizard.js::Enter on "Start from" keeps the answers already given, harness/task-system/tests/test_wizard.js::a language toggles off and back on
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.56)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 201 words
- repo structure, begin → now: code files 548 → 549; lines 72,216 → 72,329; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,903; internal imports 925 → 928; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
