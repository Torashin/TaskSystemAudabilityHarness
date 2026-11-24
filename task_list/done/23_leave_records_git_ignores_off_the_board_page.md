---
id: "23"
title: Leave records git ignores off the board page
status: done
session: f13d1ec8-c565-4695-b268-53bec27df25c
files:
  - harness/task-system/board-page.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/README.md
  - FINDINGS.md
  - task_list/README.md
created: 2026-11-24
---
# Leave records git ignores off the board page

## Goal

FYLD_research keeps record 354 out of git on purpose (public repo; .git/info/exclude), but task 21's board page wrote its title into the committed task_list/README.md; skip every record git check-ignore reports

## Plan

1. board-page.js: one git check-ignore --stdin -z call over the board's records, drop the ignored ones. 2. Test: an excluded done record is not listed or counted. 3. Lean tests and full suite. 4. README, FINDINGS; commit; fast-forward the live branch; tell the FYLD session.

## Files

- FINDINGS.md (+1 -1, 780 lines)
- harness/README.md (+4 -1, 456 lines)
- harness/task-system/board-page.js (+14 -1, 93 lines)
- harness/task-system/tests/test_lean_flow.js (+12 -0, 279 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 239 tests, 237 pass, 0 fail, 2 skipped; live task.js on a temp repo with an excluded done record -> title listed (bug reproduced); new test passes`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 256 words
- repo structure, last commit → now: code files 272; lines 40,900 → 40,925; median length 94; 90th percentile length 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 252; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
