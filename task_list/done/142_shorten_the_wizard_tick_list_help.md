---
id: "142"
title: Shorten the wizard tick-list help
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/tools/wizard-ui.cjs
  - harness/tools/wizard-skills.cjs
  - harness/tools/wizard-skill-sets.cjs
created: 2026-12-19
---
# Shorten the wizard tick-list help

## Goal

Tick lists keep the two how-to lines and use short labels for a, n and Enter

## Plan

1. Simplify tickHelp. 2. Shorten the other lines. 3. Run wizard tests.

## Files

- harness/tools/wizard-skill-sets.cjs (+2 -2, 46 lines)
- harness/tools/wizard-skills.cjs (+4 -4, 109 lines)
- harness/tools/wizard-ui.cjs (+3 -3, 79 lines)

## Checked

- `node --test test_skill_sources, test_wizard, test_wizard_existing in a clean worktree -> 44 of 44 pass`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.29 (was 0.29)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 73 words
- repo structure, begin → now: code files 560; lines 74,684; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 933; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none. Nothing committed.
