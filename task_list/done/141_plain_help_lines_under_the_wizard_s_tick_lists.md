---
id: "141"
title: Plain help lines under the wizard's tick lists
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/tools/wizard-ui.cjs
  - harness/tools/wizard-skills.cjs
  - harness/tools/wizard-skill-sets.cjs
created: 2026-12-19
---
# Plain help lines under the wizard's tick lists

## Goal

Each tick list says in plain words how to change an item, what a and n do, and what Enter does

## Plan

1. Add tickHelp to wizard-ui. 2. Use it in the four lists and shorten the prompts. 3. Run the wizard tests and preview a screen.

## Files

- harness/tools/wizard-skill-sets.cjs (+4 -2, 46 lines)
- harness/tools/wizard-skills.cjs (+9 -4, 109 lines)
- harness/tools/wizard-ui.cjs (+7 -1, 79 lines)

## Checked

- `node --test test_skill_sources, test_wizard, test_wizard_existing in a clean worktree of HEAD plus this diff -> 44 of 44 pass; scripted wizard run -> language and section screens print the new help lines`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.29 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 94 words
- repo structure, begin → now: code files 560; lines 74,671 → 74,684; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 933; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The count line above the section list still reads 'Harness skills: 1 of 180', which adds skills and slash commands together. Nothing committed.
