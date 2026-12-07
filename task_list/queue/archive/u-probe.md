---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-probe
title: Submission probe compares the worked example's job log as well
status: skipped
rank: 8
waits_on: 
adopt_if: it reports 3 path-guard rejections, 17 unsuccessful exits and a job-log difference for candidate runs 2 and 7, matching kept-data/2026-12-07-path-guard-probe.txt
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Submission probe compares the worked example's job log as well

## Goal

Judge a public coding submission by its observable output, not only its exit status (PLAN.md Step 2).

## Plan

1. Extend follow-up/fyld-queue/path-guard/probe.sh to compare the worked example's jobs.jsonl with the spec's expected lines, ignoring duration. 2. Run it in WSL on the 19 saved 7 December submissions. 3. Save the output as a new kept-data file with a manifest line. 4. Commit.
