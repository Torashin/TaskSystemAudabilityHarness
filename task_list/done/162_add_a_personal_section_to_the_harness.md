---
id: "162"
title: Add a personal section to the harness
status: done
session: 4f64844b-4acb-4e5b-bc91-85bd4b2e2a84
files:
  - harness/tools/render.cjs
  - harness/tools/wizard.cjs
  - harness/tools/wizard-settings.cjs
  - harness/tools/wizard-answers.cjs
  - harness/tools/wizard-about.cjs
  - harness/tools/wizard-existing.cjs
  - harness/task-system/tests/test_instruction_load.js
  - harness/task-system/tests/test_wizard.js
  - README.md
  - harness/README.md
created: 2026-12-22
---
# Add a personal section to the harness

## Goal

A person can tell both assistants who they are and what they do, in a private file outside the repository

## Plan

1. Read <home>/.agents/about-me.md into the instructions, like harness-local.md. 2. Wizard setting asks three questions and writes the file before install, never over an existing one. 3. Tests and README

## Files

- README.md (+1 -0, 601 lines)
- harness/README.md (+1 -1, 739 lines)
- harness/task-system/tests/test_instruction_load.js (+9 -0, 70 lines)
- harness/task-system/tests/test_wizard.js (+7 -2, 239 lines)
- harness/tools/render.cjs (+6 -5, 105 lines)
- harness/tools/wizard-about.cjs (+36 -0, 36 lines)
- harness/tools/wizard-answers.cjs (+3 -1, 88 lines)
- harness/tools/wizard-existing.cjs (+1 -1, 134 lines)
- harness/tools/wizard-settings.cjs (+5 -1, 81 lines)
- harness/tools/wizard.cjs (+5 -0, 179 lines)

## Checked

- `node --test test_instruction_load.js test_wizard.js test_uninstall.js test_machine_paths.js -> 36 of 36 pass, including a real install into a scratch home; node tools/validate.cjs -> pass, 21 checks; git check-ignore generated/CLAUDE.md -> ignored, so personal text cannot be committed from there`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_instruction_load.js::both texts carry the person\
- new duplicate blocks: 0
- complexity share (functions over 10): 0.47 (was 0.48)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 227 words
- repo structure, begin → now: code files 560 → 561; lines 71,561 → 71,623; median length 94; 90th percentile length 242; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,867; internal imports 963 → 966; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (69 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

not committed or pushed; owner has no about-me.md yet
