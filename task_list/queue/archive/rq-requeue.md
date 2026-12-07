---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 76
id: rq-requeue
title: Queue runs on the fixed candidate
status: done
rank: 1.6
waits_on: rq-fix:adopted,rq-queue:result
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Queue runs on the fixed candidate

## Goal

Measure the fixed queue-only candidate on the same frozen controller as the three deployed runs from rq-queue.

## Plan

1. Stage the fixed tree beside the first one. 2. Run three candidate queue runs on the frozen controller, GPT-6-luna high, same limits. 3. Grade offline and compare against rq-queue's three deployed runs.
