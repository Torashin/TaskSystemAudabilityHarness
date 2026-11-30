---
verdict: measured
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 90
id: queue-assign
title: Carry the kept assignment changes to the three-job coding queue
status: done
rank: 5
waits_on: 
adopt_if: 
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Carry the kept assignment changes to the three-job coding queue

## Goal

Price the kept assignment changes on the workload that decides everyday coding. Compare with the coding-pair candidate and Superpowers.

## Plan

1. Add the kept lines to the release message for the candidate only. 2. node follow-up/fyld-queue/decision.cjs --run queue-assign. 3. Report the matched change in requests and raw tokens against the coding-pair candidate.
