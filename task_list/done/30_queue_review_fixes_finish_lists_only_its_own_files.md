---
id: "30"
title: Queue review fixes: finish lists only its own files, no self-accepted proposals, no brief while proposals wait, dependencies that need a result
status: done
session: 6b39dfb9-d76a-41ef-bfb6-041b34c82e89
files:
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/README.md
  - README.md
created: 2026-11-25
---
# Queue review fixes: finish lists only its own files, no self-accepted proposals, no brief while proposals wait, dependencies that need a result

## Goal

Close the parallel review's remaining findings 3, 4 (in part) and 5: finish names only the board files this attempt wrote; a session cannot accept a proposal it made; next --brief surfaces waiting proposals instead of a brief; a waits-on entry can require a result or an adoption.

## Plan

1. boardChanges: known files to commit; other changed board files listed apart. 2. rank: refuse when proposed_by is this session. 3. next --brief with proposals waiting: print the proposals note and no brief. 4. blocker: waits_on id:result (done, not failed, results file) or id:adopted; plain id unchanged. 5. Tests, docs, skill line.

## Files

- README.md (+4 -2, 283 lines)
- harness/README.md (+12 -0, 578 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -2, 53 lines)
- harness/task-system/lean.js (+5 -1, 293 lines)
- harness/task-system/queue.js (+27 -6, 368 lines)
- harness/task-system/tests/test_queue_claims.js (+41 -0, 129 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 277 tests, 275 pass, 0 fail, 2 skipped; tools/validate.cjs -> pass`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.23 (was 0.24)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 508 words
- repo structure, begin → now: code files 292; lines 43,261 → 43,327; median length 93 → 94; 90th percentile length 309; over 400 lines 23; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 283; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Fresh workers share the dispatcher's session id; a per-claim attempt id is not built. 2. The results row's commit is HEAD at finish, before the work is committed. 3. A begin that fails after claiming leaves the item claimed but queued.
