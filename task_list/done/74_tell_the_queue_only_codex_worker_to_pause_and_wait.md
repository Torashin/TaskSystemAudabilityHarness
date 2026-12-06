---
id: "74"
title: Tell the queue-only Codex worker to pause and wait for the owner's go
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-fix
files:
  - harness/core/codex-queue/SKILL.md
  - harness/task-system/tests/test_install_codex_lean.js
created: 2026-12-06
---
# Tell the queue-only Codex worker to pause and wait for the owner's go

## Goal

A queue-only Codex worker asked to show the order and wait saves the plan, pauses and claims nothing before the owner's go.

Adopt if: The new assertion fails before the edit and passes after it, the full suite passes, and the skill's description line is unchanged.

## Plan

1. Add an assertion to test_install_codex_lean.js that the installed queue guide carries the pause-and-wait rule; see it fail. 2. Add the rule to harness/core/codex-queue/SKILL.md, keeping its description line unchanged so coding startup context is identical. 3. Run the task-system suite and validate.cjs. 4. Commit.

## Files

- harness/core/codex-queue/SKILL.md (+1 -1, 18 lines)
- harness/task-system/tests/test_install_codex_lean.js (+3 -0, 98 lines)

## Checked

- `node --test harness/task-system/tests/test_install_codex_lean.js -> exit 0`
- verdict: adopted (adopt if: The new assertion fails before the edit and passes after it, the full suite passes, and the skill's description line is unchanged.); result task_list/checks/74.json sha256 4ab37cbf618c; row in task_list/results.jsonl. Commit task_list/checks/74.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 217 words
- repo structure, begin → now: code files 370; lines 51,882 → 51,885; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Retest the fixed candidate on the live queue (rq-requeue). Full suite: 432 pass, 0 fail, 2 history tests skipped. Scratch install validate.cjs: pass, 23 checks.
