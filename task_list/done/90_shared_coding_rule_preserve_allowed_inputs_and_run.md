---
id: "90"
title: Shared coding rule: preserve allowed inputs and run the worked example
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-guidance
files:
  - harness/core/AGENTS.md
  - harness/task-system/tests/test_install_profile.js
created: 2026-12-07
---
# Shared coding rule: preserve allowed inputs and run the worked example

## Goal

Target the public coding failure (three runs rejected the grader's folder layout) with one rule every model loads (PLAN.md Step 2).

Adopt if: the suite and validator pass, and both assistants' installed instruction files carry the sentence

## Plan

1. Add to the Code section of harness/core/AGENTS.md: "Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output." 2. Install both assistants into a scratch home and confirm both installed instruction files carry it. 3. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 4. Commit.

## Files

- harness/core/AGENTS.md (+1 -0, 68 lines)
- harness/task-system/tests/test_install_profile.js (+3 -2, 69 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the suite and validator pass, and both assistants' installed instruction files carry the sentence); result task_list/checks/90.json sha256 1f6b9fd924e4; row in task_list/results.jsonl. Commit task_list/checks/90.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 162 words
- repo structure, last commit → now: code files 375 → 378; lines 52,131 → 52,259; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

None.
