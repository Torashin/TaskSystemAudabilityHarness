---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 81
id: rq-coding-more
title: Five more public coding rounds: queue-only candidate against deployed
status: done
rank: 3.7
waits_on: 
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Five more public coding rounds: queue-only candidate against deployed

## Goal

Find out whether the queue-only candidate's lower public coding mean (10.0 against 13.7 over three runs) holds with eight runs each.

## Plan

1. Run node dag.cjs run 10 in C:/tmp/h6/fyld-release-v2-5ee16823 after the ordinary-coding runs: rounds 4 to 8, candidate and deployed only, alternating which goes first, same task, model, 720 s limit and 3 dollar cap. 2. Grade with /tmp/harness-scbench-20261128/runner/.venv/bin/python grade-dag.py in WSL. 3. Pool with rounds 1 to 3. 4. Save kept-data/2026-12-07-release-coding-follow-up.json.
