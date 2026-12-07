---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-instructions
title: One instruction file for Claude Code and Codex
status: skipped
rank: 1
waits_on: 
adopt_if: node --test harness/task-system/tests/ passes and the Codex profile's instructions equal Claude Code's apart from installed paths
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One instruction file for Claude Code and Codex

## Goal

Every installer renders core/AGENTS.md through tools/render.cjs; core/CODEX-LEAN.md is gone (PLAN.md Step 1).

## Plan

1. Add a test to harness/task-system/tests/test_install_codex_lean.js that the Codex profile's AGENTS.md equals render.cjs instructionTexts().codex apart from installed paths; see it fail. 2. List the rules only CODEX-LEAN.md has (go-ahead wording, queue steer and join commands, begin-and-read in one turn) and add any core/AGENTS.md lacks. 3. Make tools/install-codex-lean.cjs write the rendered text; delete core/CODEX-LEAN.md. 4. node --test harness/task-system/tests/. 5. Commit.
