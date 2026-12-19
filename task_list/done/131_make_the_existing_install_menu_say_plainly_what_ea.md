---
id: "131"
title: Make the existing-install menu say plainly what each choice does
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/wizard-manage.cjs
  - harness/task-system/tests/test_wizard_existing.js
  - README.md
created: 2026-12-19
---
# Make the existing-install menu say plainly what each choice does

## Goal

Owner read Replace and Uninstall as the same thing and saw no plain uninstall; rename the options

## Plan

1. Relabel the five options and their hints. 2. Check tests do not pin the old text. 3. Run the wizard tests and the full suite. 4. Finish and commit.

## Files

- README.md (+1 -1, 597 lines)
- harness/tools/wizard-manage.cjs (+5 -5, 59 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 513 tests, 511 pass, 0 fail, 2 skipped; wizard --dry-run then 5 -> new labels shown, nothing changed`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 176 words
- repo structure, begin → now: code files 542; lines 71,673; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,897; internal imports 915; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (61 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
