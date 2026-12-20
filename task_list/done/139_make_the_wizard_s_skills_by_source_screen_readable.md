---
id: "139"
title: Make the wizard's skills-by-source screen readable
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/tools/wizard-skills.cjs
  - harness/task-system/tests/test_skill_sources.js
  - harness/README.md
created: 2026-12-19
---
# Make the wizard's skills-by-source screen readable

## Goal

The skills screen says what you choose, what is fixed and what is in the backup, in plain sentences

## Plan

1. Rewrite skillsStep lines in groups: choose / fixed / old skills. 2. Update test regexes. 3. Run test_skill_sources and test_wizard.

## Files

- harness/task-system/tests/test_skill_sources.js (+10 -10, 201 lines)
- harness/tools/wizard-skills.cjs (+21 -11, 117 lines)

## Checked

- `node --test test_skill_sources, test_wizard, test_wizard_existing in a clean worktree -> 44 of 44 pass; full suite there before the last one-line regex fix -> 531 tests, 527 pass, 2 skipped, 2 fail (smoke queue, fails on HEAD too, and that stale regex)`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 89 words
- repo structure, begin → now: code files 560; lines 74,668 → 74,678; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 932 → 933; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The wizard's other screens keep their wording. Nothing committed.
