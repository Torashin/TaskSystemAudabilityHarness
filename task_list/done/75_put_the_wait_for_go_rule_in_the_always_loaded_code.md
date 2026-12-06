---
id: "75"
title: Put the wait-for-go rule in the always-loaded Codex instructions
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-fix2
files:
  - harness/core/CODEX-LEAN.md
  - harness/task-system/tests/test_install_codex_lean.js
created: 2026-12-06
---
# Put the wait-for-go rule in the always-loaded Codex instructions

## Goal

A queue-only Codex worker told to wait for the go-ahead starts no experiment before it, from its first action.

Adopt if: The new assertion fails before the edit and passes after it, and the full suite passes.

## Plan

1. Add an assertion to test_install_codex_lean.js that the installed AGENTS.md carries the rule; see it fail. 2. Add one sentence to harness/core/CODEX-LEAN.md, mirroring deployed's always-loaded line. 3. Run the full suite and a scratch install with validate.cjs. 4. Commit.

## Files

- harness/core/CODEX-LEAN.md (+1 -1, 11 lines)
- harness/task-system/tests/test_install_codex_lean.js (+2 -0, 100 lines)

## Checked

- `node --test harness/task-system/tests/test_install_codex_lean.js -> exit 0`
- verdict: adopted (adopt if: The new assertion fails before the edit and passes after it, and the full suite passes.); result task_list/checks/75.json sha256 5d7bf082f3dc; row in task_list/results.jsonl. Commit task_list/checks/75.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 212 words
- repo structure, begin → now: code files 370; lines 51,885 → 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Retest on the live queue (rq-requeue). Full suite: 432 pass, 0 fail, 2 history tests skipped. Scratch install validate.cjs: pass, 23 checks. The always-loaded file grew by one sentence, about 50 tokens per request.
