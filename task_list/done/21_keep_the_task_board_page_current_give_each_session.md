---
id: "21"
title: Keep the task board page current, give each session one free code file, and route separate requests to their own record
status: done
session: f13d1ec8-c565-4695-b268-53bec27df25c
files:
  - harness/task-system/board-page.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_board_page.js
  - harness/scripts/hooks/task-gate.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/core/AGENTS.md
  - harness/instructions/CLAUDE.md
  - harness/instructions/AGENTS.md
  - harness/README.md
  - FINDINGS.md
  - task_list/README.md
  - harness/task-system/tests/test_lean_flow.js
created: 2026-11-24
---
# Keep the task board page current, give each session one free code file, and route separate requests to their own record

## Goal

FYLD's lanes wrote 82 records on 23-24 November but the page read as the board (task_list/README.md) is hand-kept and stopped on 23 November 13:47, chores were filed under the open experiment, and a commit gave each long session a new free code file; make begin, finish and adopt rewrite a record list on that page, count the free file per session, and say that a separate request gets its own record

## Plan

1. board-page.js: a marked section in task_list/README.md (in progress, newest 25 finished with journal times, counts of the other folders), created or inserted after the first heading, text outside it kept; lean.js run() calls it after begin, finish and adopt. 2. task-gate.js: code files each session wrote are kept in the repository's git folder and count toward the second file; the lean refusal for a file outside the open task says a separate request gets its own record. 3. core/AGENTS.md rule line; render. 4. Tests: board page (create, insert, rewrite, CRLF kept), gate memory across a commit. 5. Full harness tests; trial merge with queue-runner. 6. README, FINDINGS; commit; fast-forward harness-portable-measurable (deploy); render.

## Files

- FINDINGS.md (+14 -0, 780 lines)
- harness/README.md (+17 -1, 453 lines)
- harness/core/AGENTS.md (+3 -1, 55 lines)
- harness/scripts/hooks/task-gate.js (+26 -2, 193 lines)
- harness/task-system/board-page.js (+68 -0, 68 lines)
- harness/task-system/lean.js (+6 -2, 245 lines)
- harness/task-system/tests/test_lean_flow.js (+54 -0, 267 lines)
- harness/task-system/tests/test_lean_hooks.js (+16 -0, 99 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 238 tests, 236 pass, 0 fail, 2 skipped (clone-only install tests); node tools/validate.cjs -> pass`
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.26)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 955 words
- repo structure, last commit → now: code files 271 → 272; lines 40,722 → 40,888; median length 94; 90th percentile length 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 249 → 252; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Branch queue-runner (tasks 18-20) now needs a merge, not a fast-forward. 2. The harness cannot tell a chore's file from the task's own; files add still accepts it. 3. FYLD's hand-written board text below the new list still stops at 23 November; a FYLD record should bring it up to date or cut it.
