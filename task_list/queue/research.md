---
verdict: measured
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 94
id: research
title: Test a Superpowers hybrid on the owner-steered research queue
status: done
rank: 6
waits_on: 
adopt_if: 
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Test a Superpowers hybrid on the owner-steered research queue

## Goal

Superpowers does the work and a compact assignment names Fyld's standalone task and queue commands. Compare with plain Superpowers and the full candidate. Exercise reorder, pause across restart, one confirmation per worker and release after committed evidence. Deployed's 8/12 is the historical reference.

## Plan

1. Build the hybrid profile: Superpowers plugin, staged task CLI, no hooks or instruction file. 2. node follow-up/fyld-queue/decision.cjs --run research (order: hybrid, superpowers, candidate). 3. Grade the 12 owner controls, committed evidence before release, and evidence against the final source and test.
