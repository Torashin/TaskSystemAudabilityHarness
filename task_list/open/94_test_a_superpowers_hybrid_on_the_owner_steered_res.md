---
id: "94"
title: Test a Superpowers hybrid on the owner-steered research queue
status: in_progress
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: research
files:
  - follow-up/fyld-queue/decision/research.json
created: 2026-11-30
---
# Test a Superpowers hybrid on the owner-steered research queue

## Goal

Superpowers does the work and a compact assignment names Fyld's standalone task and queue commands. Compare with plain Superpowers and the full candidate. Exercise reorder, pause across restart, one confirmation per worker and release after committed evidence. Deployed's 8/12 is the historical reference.

## Plan

1. Build the hybrid profile: Superpowers plugin, staged task CLI, no hooks or instruction file. 2. node follow-up/fyld-queue/decision.cjs --run research (order: hybrid, superpowers, candidate). 3. Grade the 12 owner controls, committed evidence before release, and evidence against the final source and test.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
