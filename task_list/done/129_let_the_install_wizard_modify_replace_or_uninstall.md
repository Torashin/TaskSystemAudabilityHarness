---
id: "129"
title: Let the install wizard modify, replace or uninstall an existing install
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/**
  - harness/task-system/tests/**
  - README.md
  - FINDINGS.md
created: 2026-12-19
---
# Let the install wizard modify, replace or uninstall an existing install

## Goal

The wizard detects existing installs and offers modify, replace or uninstall, running only what install.cjs and uninstall.cjs do.

## Plan

1. wizard-existing.cjs detects installs and builds answers and uninstall plans. 2. wizard-manage.cjs shows the screen and runs uninstall. 3. wire into wizard.cjs, remember custom homes. 4. tests, README, FINDINGS, suite, validate.

## Files

- FINDINGS.md (+1 -0, 1074 lines)
- README.md (+2 -0, 597 lines)
- harness/task-system/tests/test_wizard.js (+3 -2, 163 lines)
- harness/task-system/tests/test_wizard_existing.js (+140 -0, 140 lines)
- harness/tools/wizard-answers.cjs (+5 -2, 78 lines)
- harness/tools/wizard-existing.cjs (+121 -0, 121 lines)
- harness/tools/wizard-manage.cjs (+59 -0, 59 lines)
- harness/tools/wizard.cjs (+34 -6, 158 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 508 tests, 506 pass, 0 fail, 2 skip; node tools/validate.cjs -> pass, 21 checks; test_wizard_existing.js 8 new tests with real installs/uninstalls in scratch homes`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_wizard_existing.js::with no install the first screen is the usual Step 1, harness/task-system/tests/test_wizard_existing.js::a saved custom home with an install is listed, and Modify keeps its options, harness/task-system/tests/test_wizard_existing.js::Uninstall asks for yes, cancels on anything else, then restores the home, harness/task-system/tests/test_wizard_existing.js::Uninstall is refused when the record names a missing backup, harness/task-system/tests/test_wizard_existing.js::a system-wide install of the real home is found, and another copy of the harness is named, harness/task-system/tests/test_wizard_existing.js::an isolated profile is found, Modify keeps its options and Uninstall is refused, harness/task-system/tests/test_wizard_existing.js::Replace shows the uninstall before the install in a dry run, harness/task-system/tests/test_wizard_existing.js::Replace uninstalls first, then installs from defaults
- new duplicate blocks: 1
- test-only duplicate blocks: 1 (harness/task-system/tests/test_wizard_existing.js:7-12 matches harness/task-system/tests/test_wizard.js:7-12)
- complexity share (functions over 10): 0.45 (was 0.75)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 238 words
- repo structure, begin → now: code files 538 → 541; lines 71,164 → 71,516; median length 94; 90th percentile length 269 → 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,889 → 3,897; internal imports 907 → 914; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (61 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Isolated profiles cannot be uninstalled or replaced (no tool removes them). Installs in custom homes are found only when saved in customHomes; isolated profiles in custom homes are not detected. Saved wizard answers for an uninstalled custom home are left in place.
