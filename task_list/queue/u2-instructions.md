---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 85
id: u2-instructions
title: One instruction file for Claude Code and Codex
status: done
rank: 1
waits_on: 
adopt_if: the suite and validator pass, and the installed instruction files of both assistants are equal apart from installed paths
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One instruction file for Claude Code and Codex

## Goal

Both assistants load core/AGENTS.md as rendered by tools/render.cjs; core/CODEX-LEAN.md is gone (PLAN.md Step 1).

## Plan

1. Add a test to harness/task-system/tests/test_install_codex_lean.js that installs the Codex profile and the Claude Code profile into scratch homes and compares the instruction files they write, apart from installed paths; see it fail. Comparing render.cjs instructionTexts() is not enough: it already passes on this split tree. 2. List the rules only CODEX-LEAN.md has (go-ahead wording, queue steer and join commands, begin-and-read in one turn) and add any core/AGENTS.md lacks. 3. Make tools/install-codex-lean.cjs write the rendered text; delete core/CODEX-LEAN.md. 4. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 5. Commit.
