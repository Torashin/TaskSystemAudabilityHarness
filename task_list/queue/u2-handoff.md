---
id: u2-handoff
title: Queue handoff from a plain request on both models
status: queued
rank: 14
waits_on: u2-pin:result,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Queue handoff from a plain request on both models

## Goal

Apply the PLAN.md Step 3 handoff rule, which requires the result file committed, on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Claude Code: 3 candidate runs. Baseline: deployed's saved 3 regraded with the commit rule, 2 of 3 (kept-data/2026-12-07-release-claude.json). 3. Codex: 3 candidate and 3 deployed runs on the ported fixture, alternating. 4. Grade with the commit rule. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.
