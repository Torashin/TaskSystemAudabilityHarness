---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-decision
title: Release decision for the unified candidate
status: skipped
rank: 14
waits_on: u-ordinary:result,u-public:result,u-queue:result,u-handoff:result
adopt_if: every Step 3 rule in PLAN.md holds on both models and the candidate's raw tokens over all Step 3 runs are at most deployed's for the same checks
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Release decision for the unified candidate

## Goal

Release the unified candidate or keep deployed, by the PLAN.md Step 4 rule.

## Plan

1. Combine the four Step 3 results and the startup measure into one kept-data JSON with a manifest line. 2. Apply the Step 3 rules per model and the raw-token rule. 3. Record the decision and the tables in FINDINGS.md. 4. Commit.
