---
verdict: measured
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 100
id: u2-decision
title: Release decision for the unified candidate
status: done
rank: 15
waits_on: u2-ordinary,u2-public,u2-queue,u2-handoff
adopt_if: every Step 3 rule in PLAN.md holds on both models, and on each model the candidate's raw-token subtotal is settled as at most deployed's
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Release decision for the unified candidate

## Goal

Release the unified candidate or keep deployed, by the PLAN.md Step 4 rule. Runs even when a paid check failed or left nothing usable.

## Plan

1. Combine the four Step 3 results and u2-pin's startup measure into one kept-data JSON with a manifest line. A check that failed or left nothing usable counts as its rules failing. 2. Apply each Step 3 rule per model. 3. Compare raw tokens per check and per model, same roles and runs, with the PLAN.md bounds rule; mark unsettled comparisons inconclusive. 4. Record release or keep deployed, with every failing or unsettled rule, in FINDINGS.md. 5. Commit.
