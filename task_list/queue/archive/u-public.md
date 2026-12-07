---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-public
title: Public coding on both models, 8 runs each
status: skipped
rank: 11
waits_on: u-startup:result,u-probe:adopted,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Public coding on both models, 8 runs each

## Goal

The unified candidate reaches at least deployed's public coding total on each model with no path-guard rejection (PLAN.md Step 3).

## Plan

1. Record the rule on this item before the first run. 2. Codex: 8 candidate runs of dag_execution checkpoint 1 (dag.cjs pattern, GPT-6-luna high, 720 s) against deployed's saved eight (121 checks). 3. Claude Code: port the driver, then 8 candidate and 8 deployed runs on Haiku 5.5, alternating order. 4. Grade with the official grader in WSL and run the probe on every submission. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.
