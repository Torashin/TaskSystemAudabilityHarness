---
id: "53"
title: Name the regression test and commit in each record
status: done
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
item: record
files:
  - harness/checks/tests.cjs
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/core/AGENTS.md
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/README.md
  - follow-up/study-007/**
created: 2026-11-27
---
# Name the regression test and commit in each record

## Goal

A reader can find and rerun the test a record cites, and the commit that holds the work, with no extra model tokens.

Adopt if: Every cited test resolves in the repository, the selected local tests pass, and the always-loaded instructions grow by at most 200 bytes.

## Plan

1. finish lists the test functions the diff adds or changes as path::name, read from the diff. 2. The end message's Record line names the commit when one was made. 3. Test both in task-system/tests. 4. Save follow-up/study-007/results/record.json with the tests run and the bytes the instructions grew by.

## Files

- follow-up/study-007/record.cjs (+58 -0, 58 lines)
- follow-up/study-007/results/record.json (+370 -0, 370 lines)
- harness/README.md (+8 -0, 602 lines)
- harness/checks/run.cjs (+2 -0, 111 lines)
- harness/checks/tests.cjs (+19 -0, 19 lines)
- harness/core/AGENTS.md (+1 -1, 59 lines)
- harness/task-system/lean.js (+2 -0, 336 lines)
- harness/task-system/tests/test_lean_checks.js (+11 -0, 129 lines)
- harness/task-system/tests/test_lean_flow.js (+7 -3, 527 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js (in harness/) -> 309 pass, 0 fail, 2 skipped; node follow-up/study-007/record.cjs -> 16 of 16 Study 6 fixes get a test line that the Study 6 reader grader resolves (task-system/tests/test_lean_checks.js::tests: definitions on added lines of test files, as file::name, in diff order)`
- verdict: adopted (adopt if: Every cited test resolves in the repository, the selected local tests pass, and the always-loaded instructions grow by at most 200 bytes.); result follow-up/study-007/results/record.json sha256 afd4f3eb649c; row in task_list/results.jsonl. Commit follow-up/study-007/results/record.json with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens priced as 842,180 input tokens (input ×1: 54; cache write ×1.25: 0, ×2: 30,063; cache read ×0.1: 6,909,604; output ×5: 18,208); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.24 (was 0.18)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 266 words
- repo structure, begin → now: code files 306 → 308; lines 45,087 → 45,183; median length 94 → 92; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 309 → 310; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

A test changed without a new definition is not listed; the line then says none.
