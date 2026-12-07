---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-steer
title: Let a relayed --steer reorder through the rank lock when the rank is unchanged
status: skipped
rank: 6
waits_on: 
adopt_if: the replay accepts the relayed steer and node --test harness/task-system/tests/ passes
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Let a relayed --steer reorder through the rank lock when the rank is unchanged

## Goal

Fix the candidate's refusal of a worker relaying the owner's reorder (FINDINGS.md, 7 December, left open).

## Plan

1. Extract replays/reorder.cjs from kept-data/2026-12-07-release-qualification.zip into a scratch folder and run it on this tree; see the refusal. 2. Change the rank lock in harness/task-system/queue.js or queue-order.js to accept the relayed steer when the rank does not change; add a test. 3. Rerun the replay. 4. node --test harness/task-system/tests/. 5. Commit.
