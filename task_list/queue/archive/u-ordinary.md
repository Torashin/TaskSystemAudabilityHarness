---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-ordinary
title: Ordinary coding on both models, both fixtures
status: skipped
rank: 10
waits_on: u-startup:result,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Ordinary coding on both models, both fixtures

## Goal

Both models pass both ordinary-coding fixtures wherever deployed does (PLAN.md Step 3).

## Plan

1. Record the rule on this item before the first run. 2. Run the 75-check Codex fixture (ordinary.cjs pattern, C:/tmp/h6/fyld-ordinary-v2-d345334b) and the 7-check median() fixture (claude-coding.cjs pattern, C:/tmp/h6/fyld-release-v2-5ee16823) on GPT-6-luna through Codex and Haiku 5.5 through Claude Code, 3 runs each; port each driver to the other assistant first. 3. Run deployed for any model and fixture pair it has no result for. 4. Grade, save a kept-data JSON with raw tokens and a manifest line. 5. Commit.
