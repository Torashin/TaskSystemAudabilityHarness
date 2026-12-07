---
id: "85"
title: One instruction file for Claude Code and Codex
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-instructions
files:
  - harness/core/AGENTS.md
  - harness/core/CODEX-LEAN.md
  - harness/tools/install-codex-lean.cjs
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/task-system/tests/test_install_profile.js
created: 2026-12-07
---
# One instruction file for Claude Code and Codex

## Goal

Both assistants load core/AGENTS.md as rendered by tools/render.cjs; core/CODEX-LEAN.md is gone (PLAN.md Step 1).

Adopt if: the suite and validator pass, and the installed instruction files of both assistants are equal apart from installed paths

## Plan

1. Add a test to harness/task-system/tests/test_install_codex_lean.js that installs the Codex profile and the Claude Code profile into scratch homes and compares the instruction files they write, apart from installed paths; see it fail. Comparing render.cjs instructionTexts() is not enough: it already passes on this split tree. 2. List the rules only CODEX-LEAN.md has (go-ahead wording, queue steer and join commands, begin-and-read in one turn) and add any core/AGENTS.md lacks. 3. Make tools/install-codex-lean.cjs write the rendered text; delete core/CODEX-LEAN.md. 4. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 5. Commit.

## Files

- harness/core/AGENTS.md (+2 -1, 67 lines)
- harness/core/CODEX-LEAN.md (+0 -11, 0 lines)
- harness/task-system/tests/test_install_codex_lean.js (+3 -5, 98 lines)
- harness/task-system/tests/test_install_profile.js (+9 -0, 68 lines)
- harness/tools/install-codex-lean.cjs (+5 -11, 119 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the suite and validator pass, and the installed instruction files of both assistants are equal apart from installed paths); result task_list/checks/85.json sha256 1c582f98c40d; row in task_list/results.jsonl. Commit task_list/checks/85.json with the work: an item that needs this result starts once it is committed
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_profile.js::fresh Claude and dedicated Codex installs load identical working rules
- new duplicate blocks: 0
- complexity share (functions over 10): 0.35 (was 0.38)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 284 words
- repo structure, last commit → now: code files 371 → 378; lines 51,941 → 52,220; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738 → 3,745; internal imports 444 → 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None.
