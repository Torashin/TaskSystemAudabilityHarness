---
id: "130"
title: Uninstall isolated coding profiles from the wizard
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/**
  - harness/task-system/tests/**
  - README.md
  - FINDINGS.md
created: 2026-12-19
---
# Uninstall isolated coding profiles from the wizard

## Goal

Add uninstall-profile.cjs that moves an isolated profile into a backup and removes outside registrations, and let the wizard use it.

## Plan

1. Read coding-profile.cjs registrations. 2. Write uninstall-profile.cjs. 3. Wire into wizard-existing and detection in custom homes. 4. Tests, docs, suite, validate.

## Files

- FINDINGS.md (+1 -1, 1074 lines)
- README.md (+1 -1, 597 lines)
- harness/task-system/tests/test_wizard_existing.js (+87 -8, 219 lines)
- harness/tools/uninstall-profile.cjs (+62 -0, 62 lines)
- harness/tools/wizard-answers.cjs (+2 -2, 78 lines)
- harness/tools/wizard-existing.cjs (+17 -4, 134 lines)
- harness/tools/wizard-manage.cjs (+3 -3, 59 lines)
- harness/tools/wizard.cjs (+8 -5, 161 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 513 tests, 511 pass, 0 fail, 2 skip; node tools/validate.cjs -> pass; test_wizard_existing.js 13 tests incl. real uninstall-profile runs and a forced rename failure rollback`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_wizard_existing.js::an isolated profile is found and Modify keeps its options, harness/task-system/tests/test_wizard_existing.js::uninstall-profile moves the whole profile aside and removes only its own registrations, harness/task-system/tests/test_wizard_existing.js::uninstall-profile puts the registration file back when the folder cannot move, harness/task-system/tests/test_wizard_existing.js::the wizard uninstalls an isolated profile after yes and shows what it does first, harness/task-system/tests/test_wizard_existing.js::Replace of an isolated profile uninstalls it, then installs a fresh one, harness/task-system/tests/test_wizard_existing.js::an isolated profile in a saved custom home is found and kept by Modify
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.45)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 242 words
- repo structure, begin → now: code files 541 → 542; lines 71,516 → 71,673; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,897; internal imports 914 → 915; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (61 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
