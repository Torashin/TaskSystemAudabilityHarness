---
verdict: measured
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 85
id: coding-pair
title: Compare unchanged Superpowers with the current candidate on the three-job coding queue
status: done
rank: 1
waits_on: 
adopt_if: 
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Compare unchanged Superpowers with the current candidate on the three-job coding queue

## Goal

Measure both setups on the same three jobs with the same model, effort, fixture, grader and a 600-second limit. Expect the candidate to need more requests. Learn how many, and where.

## Plan

1. Pin candidate 69f07ff and Superpowers 22f0b46 in the runner. 2. node follow-up/fyld-queue/decision.cjs --run coding-pair (order: superpowers, candidate). 3. Save requests, cache reads, raw tokens, dollars, seconds, turns and the 75 hidden checks to follow-up/fyld-queue/decision/coding-pair.json.
