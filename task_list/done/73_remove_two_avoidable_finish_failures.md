---
id: "73"
title: Remove two avoidable finish failures
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: finish-gates
files:
  - harness/checks/complexity.cjs
  - harness/checks/duplicates.cjs
  - harness/checks/tests.cjs
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/task-system/tests/test_finish_inputs.js
  - harness/core/AGENTS.md
  - follow-up/fyld-queue/finish-gates.json
created: 2026-11-29
---
# Remove two avoidable finish failures

## Goal

All four reviewed harness runs hit test duplication. A separate Linux pilot stalled on Python input. Report copies added only in tests, keep production copies blocking, and give the Python scorer a regular input file. Expect useful evidence with fewer retries and no stalled record.

## Plan

1. Test production, test-only and mixed duplicates. 2. Exercise Python AST scoring through a regular input file. 3. Render and validate the instructions.

## Files

- follow-up/fyld-queue/finish-gates.json (+62 -0, 62 lines)
- harness/checks/complexity.cjs (+23 -2, 144 lines)
- harness/checks/duplicates.cjs (+24 -11, 92 lines)
- harness/checks/run.cjs (+5 -6, 114 lines)
- harness/checks/tests.cjs (+1 -1, 19 lines)
- harness/core/AGENTS.md (+1 -1, 64 lines)
- harness/task-system/lean.js (+2 -1, 363 lines)
- harness/task-system/tests/test_finish_inputs.js (+69 -0, 69 lines)

## Checked

- `node --test task-system/tests/test_finish_inputs.js and the named suites -> 70 Windows checks and 6 Linux checks passed. node harness/tools/validate.cjs -> exit 0`
- verdict: adopted; result follow-up/fyld-queue/finish-gates.json sha256 108a7c565fea; row in task_list/results.jsonl. Commit follow-up/fyld-queue/finish-gates.json with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_finish_inputs.js::finish traces a copy from , harness/task-system/tests/test_finish_inputs.js::a production match beyond three test examples still blocks, harness/task-system/tests/test_finish_inputs.js::Python scores UTF-8 source through a regular input file, harness/task-system/tests/test_finish_inputs.js::a missing temporary folder leaves the approximate score available
- new duplicate blocks: 0
- complexity share (functions over 10): 0.35 (was 0.37)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 154 words
- repo structure, begin → now: code files 346 → 347; lines 49,076 → 49,179; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,709; internal imports 368 → 373; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The full nested Linux Codex pilot was not repeated.
