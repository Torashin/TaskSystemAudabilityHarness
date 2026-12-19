---
id: "128"
title: Add an interactive install wizard
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/**
  - harness/core/**
  - harness/task-system/tests/**
  - README.md
  - FINDINGS.md
created: 2026-12-19
---
# Add an interactive install wizard

## Goal

Let the owner choose install location, assistants, skills by section and every setting from one guided command

## Plan

1. Group skills in core/skill-groups.json. 2. Write wizard UI helpers, group loader and flow. 3. Test with scripted stdin in --dry-run and one real temp-home install. 4. Update README and FINDINGS, run suite and validate.

## Files

- FINDINGS.md (+2 -1, 1073 lines)
- README.md (+11 -0, 595 lines)
- harness/core/skill-groups.json (+205 -0, 205 lines)
- harness/task-system/tests/test_wizard.js (+162 -0, 162 lines)
- harness/tools/skill-groups.cjs (+40 -0, 40 lines)
- harness/tools/wizard-answers.cjs (+75 -0, 75 lines)
- harness/tools/wizard-settings.cjs (+77 -0, 77 lines)
- harness/tools/wizard-skills.cjs (+50 -0, 50 lines)
- harness/tools/wizard-ui.cjs (+70 -0, 70 lines)
- harness/tools/wizard.cjs (+130 -0, 130 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 500 tests, 498 pass, 0 fail, 2 skip; node tools/validate.cjs -> status pass, 21 checks`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_wizard.js::--help prints the usage and the flags, harness/task-system/tests/test_wizard.js::all defaults make a bare install command and first screens read as steps, harness/task-system/tests/test_wizard.js::isolated profile for Claude Code only, harness/task-system/tests/test_wizard.js::a custom home becomes --home, harness/task-system/tests/test_wizard.js::a section and a single skill can be left out, harness/task-system/tests/test_wizard.js::the slash-command section is one switch, harness/task-system/tests/test_wizard.js::experiment-queue stays installed however it is toggled, harness/task-system/tests/test_wizard.js::settings change values and switch hooks off with a warning, and 7 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.63 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 358 words: bold-labels "4 items"
- repo structure, begin → now: code files 531 → 538; lines 70,560 → 71,164; median length 94; 90th percentile length 269; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,883 → 3,889; internal imports 895 → 907; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (60 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none. The wizard does not offer --version installs; wizard-skills section marks use [~] for partly selected sections.
