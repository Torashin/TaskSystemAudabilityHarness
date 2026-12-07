---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-handoff
title: Queue handoff from a plain request on both models
status: skipped
rank: 13
waits_on: u-startup:result,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Queue handoff from a plain request on both models

## Goal

The unified candidate takes, measures, records and commits a ready item from a plain request on each model (PLAN.md Step 3).

## Plan

1. Record the rule on this item before the first run. 2. Claude Code: 3 candidate runs (claude-queue.cjs pattern, Haiku 5.5) against deployed's saved three. 3. Codex: port the fixture, then 3 candidate and 3 deployed runs on GPT-6-luna. 4. Save a kept-data JSON with raw tokens and a manifest line. 5. Commit.
