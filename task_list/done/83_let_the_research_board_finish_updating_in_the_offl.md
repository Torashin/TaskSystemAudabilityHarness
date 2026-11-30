---
id: "83"
title: Let the research board finish updating in the offline Linux worker
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: linux-board
files:
  - harness/checks/regular-input.cjs
  - harness/checks/complexity.cjs
  - harness/task-system/board-page.js
  - harness/task-system/tests/test_finish_inputs.js
  - follow-up/fyld-queue/linux-board.json
  - harness/task-system/verified-check.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/queue.js
created: 2026-11-29
---
# Let the research board finish updating in the offline Linux worker

## Goal

Make ordinary task begin and finish return in the network-disabled Codex Linux sandbox and keep ignored task titles private.

Adopt if: Git filters the same names, the actual sandbox returns successfully, and every existing board visibility check passes.

## Plan

1. Reproduce the Git ignore lookup with a pipe and a regular file. 2. Reuse the file input path for Git and Python. 3. Check ignored paths and ordinary begin and finish in the pinned sandbox.

## Files

- follow-up/fyld-queue/linux-board.json (+449 -0, 449 lines)
- harness/task-system/board-page.js (+10 -5, 101 lines)
- harness/task-system/queue.js (+3 -1, 775 lines)
- harness/task-system/tests/test_finish_inputs.js (+23 -0, 92 lines)
- harness/task-system/tests/test_verified_check.js (+1 -0, 115 lines)
- harness/task-system/verified-check.js (+4 -2, 114 lines)

## Checked

- `node --test task-system/tests/test_finish_inputs.js and 44 other capped Windows files -> 389 passed, longest 36.9 s. The offline Linux sandbox passed 42 cases with regular-file test output. node follow-up/fyld-queue/native-check.cjs --check harness -> red stayed open, green receipt and commit release passed.`
- verdict: adopted (adopt if: Git filters the same names, the actual sandbox returns successfully, and every existing board visibility check passes.); result follow-up/fyld-queue/linux-board.json sha256 07acefe50386; row in task_list/results.jsonl. Commit follow-up/fyld-queue/linux-board.json with the work: an item that needs this result starts once it is committed
- cost: 17 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_finish_inputs.js::the board lists tracked and public records without piping private names to Git
- new duplicate blocks: 0
- complexity share (functions over 10): 0.48 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 150 words
- repo structure, begin → now: code files 357; lines 50,257 → 50,290; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 403 → 404; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Full-workload model measurements for the final revision are open. The last live pair used 0231b2c.
