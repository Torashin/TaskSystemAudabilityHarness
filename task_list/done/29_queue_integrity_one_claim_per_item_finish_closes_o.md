---
id: "29"
title: Queue integrity: one claim per item, finish closes only its own item, a retried finish adds no second row, adopt moves the claim
status: done
session: 6b39dfb9-d76a-41ef-bfb6-041b34c82e89
files:
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/README.md
created: 2026-11-25
---
# Queue integrity: one claim per item, finish closes only its own item, a retried finish adds no second row, adopt moves the claim

## Goal

Two sessions can never both take one queue item, a task can close only the item it holds, an interrupted finish can be retried without a duplicate results row, and adopt moves the item's queue-mode claim with the task (parallel review findings 1, 2 and part of 4).

## Plan

1. queue.js: claim an item by creating task_list/.ids/item-<id> (one caller wins); begin --from claims before writing the record. 2. checkVerdict refuses an item another task holds or that is skipped; recordResult claims an unclaimed --item, reuses this task's existing row on a retry. 3. adopt re-stamps the item's session. 4. test_queue_claims.js: simultaneous begin --from (one wins, 5 tries), finish --item on another session's item refused, forced failure mid-finish then retry gives one row, adopt moves queue mode.

## Files

- harness/README.md (+12 -0, 566 lines)
- harness/task-system/lean.js (+4 -1, 289 lines)
- harness/task-system/queue.js (+33 -6, 347 lines)
- harness/task-system/tests/test_queue_claims.js (+88 -0, 88 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 273 tests, 271 pass, 0 fail, 2 skipped; test_queue_claims.js against dev's code -> 0 of 5 pass, with this change 5 of 5; tools/validate.cjs -> pass`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.24 (was 0.22)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 305 words
- repo structure, begin → now: code files 291 → 292; lines 43,143 → 43,261; median length 94 → 93; 90th percentile length 309; over 400 lines 23; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 282 → 283; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Parallel review findings still open: finish's commit list sweeps in every changed board file (return only this attempt's paths); queue rank has no role check (a research session can accept its own proposal); next --brief hides proposals; fresh workers share the dispatcher's session id (no per-claim attempt id); a failed item unblocks its dependents (let a dependency require an attempt, a verified result or an adopted change). 2. The results row's commit is HEAD at finish, before the work is committed; record the result commit separately. 3. A claim folder made by a begin that then fails leaves the item claimed but queued; rare, not handled. 4. Study 4 left over from task 28 stands.
