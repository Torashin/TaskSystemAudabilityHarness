---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 86
id: u2-steer
title: Let a worker relay the owner's reorder without taking the rank from the owner
status: done
rank: 7
waits_on: 
adopt_if: the replay passes here and fails on f7cc183, and the suite and validator pass
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Let a worker relay the owner's reorder without taking the rank from the owner

## Goal

Fix the candidate's refusal of a worker relaying the owner's reorder (FINDINGS.md, 7 December, left open), with a replay that asserts (PLAN.md Step 2).

## Plan

1. Extract replays/reorder.cjs from kept-data/2026-12-07-release-qualification.zip into a scratch folder. It prints exit codes and cannot fail. 2. Write follow-up/unification/reorder-assert.cjs from it. Setup: the owner runs queue rank filtering 1 --steer "<words>"; filtering also has an unrelated owner wait; the queue is paused. Worker W relays queue rank filtering 1 --remove-wait smoothing:result --steer "<the owner's words>". Assert: exit 0; smoothing:result removed; the owner wait kept; the pause kept; rank still 1; rank_owner still the owner. Also assert W cannot move filtering to another rank. 3. Run it on this tree; see it fail (queue.js line 253 makes the caller rank_owner on any --steer). 4. Fix rank() in harness/task-system/queue.js and queue-order.js; add the same cases to the queue tests. 5. Run the replay here (pass) and on a scratch checkout of f7cc183 (fail). 6. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 7. Commit.
