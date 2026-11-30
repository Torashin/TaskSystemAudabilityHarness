---
verdict: measured
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
task: 91
id: reverse
title: Repeat the deciding comparison in reverse order
status: done
rank: 7
waits_on: 
adopt_if: 
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Repeat the deciding comparison in reverse order

## Goal

One run per setup cannot separate a setup from run-to-run spread. Repeat the pair that decides each recommendation in the opposite order, inside the budget.

## Plan

1. Name the deciding pair from the results so far. 2. node follow-up/fyld-queue/decision.cjs --run reverse. 3. Report both orders side by side.
