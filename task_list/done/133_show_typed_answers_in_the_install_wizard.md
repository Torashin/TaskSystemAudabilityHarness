---
id: "133"
title: Show typed answers in the install wizard
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/wizard-ui.cjs
  - harness/task-system/tests/test_wizard_ui.js
created: 2026-12-19
---
# Show typed answers in the install wizard

## Goal

In a real terminal the wizard hid what the owner typed; give readline the output stream and its prompt

## Plan

1. Pass output to createInterface and show the question with rl.setPrompt/prompt in a terminal. 2. Add a test that drives the prompter through a fake terminal and checks the typed text is echoed after the question. 3. Run wizard tests and the full suite. 4. Finish and commit.

## Files

- harness/task-system/tests/test_wizard_ui.js (+23 -0, 23 lines)
- harness/tools/wizard-ui.cjs (+5 -2, 73 lines)

## Checked

- `node --test test_wizard_ui.js -> fails on the old wizard-ui.cjs, passes with the fix; full suite -> ℹ tests 525 ℹ pass 523 ℹ fail 0 ℹ skipped 2 `
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_wizard_ui.js::a terminal shows the question and echoes the typed answer
- new duplicate blocks: 0
- complexity share (functions over 10): 0.35 (was 0.41)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 113 words
- repo structure, begin → now: code files 547 → 548; lines 72,190 → 72,216; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,903; internal imports 924 → 925; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

owner to confirm typing shows in a real terminal
