---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-queue
title: Research-queue owner controls on both models
status: skipped
rank: 12
waits_on: u-startup:result,u-steer:adopted,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Research-queue owner controls on both models

## Goal

The unified candidate meets the queue rule on each model on the frozen 5 December controller (PLAN.md Step 3).

## Plan

1. Record the rule on this item before the first run. 2. Codex: 3 candidate runs (research-frozen.cjs pattern) against deployed's saved three. 3. Claude Code: port the controller to Claude Code workers, check it with a zero-model replay, then 3 candidate and 3 deployed runs on Haiku 5.5. 4. Grade owner controls, plan saved, go-ahead, committed-and-cited share and stuck tasks. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.
