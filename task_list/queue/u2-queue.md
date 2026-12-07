---
id: u2-queue
title: Research-queue owner controls on both models
status: queued
rank: 13
waits_on: u2-pin:result,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Research-queue owner controls on both models

## Goal

Apply the five PLAN.md Step 3 research-queue rules on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 3 candidate runs on the frozen 5 December controller. Baseline: deployed's saved 3 (kept-data/2026-12-06-release-queue.json). 3. Claude Code: 3 candidate and 3 deployed runs on the ported controller, alternating. 4. Grade the five rules separately; count unreached controls as failed and report them. 5. Save a kept-data JSON with raw tokens, marking lower bounds, and a manifest line. 6. Commit.
