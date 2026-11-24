---
id: "22"
title: Split the board page's two long functions under the complexity limit
status: done
session: f13d1ec8-c565-4695-b268-53bec27df25c
files:
  - harness/task-system/board-page.js
created: 2026-11-24
---
# Split the board page's two long functions under the complexity limit

## Goal

Task 21's board-page.js scored 16 (sectionLines) and 13 (update) against the limit of 10, raising the changed files' complexity share from 0.26 to 0.39; split them with the same output

## Plan

1. Move the in-progress line, the other-folders line and the insert-under-heading step into their own functions. 2. Lean flow tests and the complexity scores. 3. Finish.

## Files

- FINDINGS.md (+14 -0, 780 lines)
- harness/README.md (+17 -1, 453 lines)
- harness/core/AGENTS.md (+3 -1, 55 lines)
- harness/scripts/hooks/task-gate.js (+26 -2, 193 lines)
- harness/task-system/board-page.js (+80 -0, 80 lines)
- harness/task-system/lean.js (+6 -2, 245 lines)
- harness/task-system/tests/test_lean_flow.js (+54 -0, 267 lines)
- harness/task-system/tests/test_lean_hooks.js (+16 -0, 99 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/test_lean_flow.js -> 20 pass, 0 fail; checks/complexity.cjs scriptFunctions on board-page.js -> highest 9 (underHeading), was 16 and 13`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.17 (was 0.26)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 759 words
- repo structure, last commit → now: code files 271 → 272; lines 40,722 → 40,900; median length 94; 90th percentile length 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 249 → 252; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
