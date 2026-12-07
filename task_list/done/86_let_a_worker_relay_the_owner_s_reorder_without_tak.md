---
id: "86"
title: Let a worker relay the owner's reorder without taking the rank from the owner
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-steer
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-order.js
  - harness/task-system/tests/test_owner_controls.js
  - follow-up/unification/reorder-assert.cjs
  - harness/task-system/tests/test_reorder_relay.js
created: 2026-12-07
---
# Let a worker relay the owner's reorder without taking the rank from the owner

## Goal

Fix the candidate's refusal of a worker relaying the owner's reorder (FINDINGS.md, 7 December, left open), with a replay that asserts (PLAN.md Step 2).

Adopt if: the replay passes here and fails on f7cc183, and the suite and validator pass

## Plan

1. Extract replays/reorder.cjs from kept-data/2026-12-07-release-qualification.zip into a scratch folder. It prints exit codes and cannot fail. 2. Write follow-up/unification/reorder-assert.cjs from it. Setup: the owner runs queue rank filtering 1 --steer "<words>"; filtering also has an unrelated owner wait; the queue is paused. Worker W relays queue rank filtering 1 --remove-wait smoothing:result --steer "<the owner's words>". Assert: exit 0; smoothing:result removed; the owner wait kept; the pause kept; rank still 1; rank_owner still the owner. Also assert W cannot move filtering to another rank. 3. Run it on this tree; see it fail (queue.js line 253 makes the caller rank_owner on any --steer). 4. Fix rank() in harness/task-system/queue.js and queue-order.js; add the same cases to the queue tests. 5. Run the replay here (pass) and on a scratch checkout of f7cc183 (fail). 6. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 7. Commit.

## Files

- follow-up/unification/reorder-assert.cjs (+7 -0, 7 lines)
- harness/task-system/queue.js (+4 -2, 790 lines)
- harness/task-system/tests/test_reorder_relay.js (+45 -0, 45 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && set -o pipefail && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js | tee /tmp/u2-steer-86-native-suite.tap && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the replay passes here and fails on f7cc183, and the suite and validator pass); result task_list/checks/86.json sha256 d5ae7e660379; row in task_list/results.jsonl. Commit task_list/checks/86.json with the work: an item that needs this result starts once it is committed
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.6 (was 0.6)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 266 words
- repo structure, last commit → now: code files 371 → 378; lines 51,941 → 52,212; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738 → 3,745; internal imports 444 → 448; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none
