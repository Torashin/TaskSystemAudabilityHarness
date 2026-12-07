---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 87
id: u2-probe
title: Submission probe: explicit list, absolute paths, parsed job records
status: done
rank: 8
waits_on: 
adopt_if: started by a relative path, it gives the same exit codes as kept-data/2026-12-07-path-guard-probe.txt for the 19 runs (3 path-guard rejections, 17 unsuccessful exits) and reports a job-record difference for candidate runs 2 and 7
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Submission probe: explicit list, absolute paths, parsed job records

## Goal

Judge a public coding submission by its observable output, including the worked example's job records (PLAN.md Step 2).

## Plan

1. Change follow-up/fyld-queue/path-guard/probe.sh to take the submission list file as its first argument and set its own folder with cd "$(dirname "$0")" && pwd. 2. For the worked example, parse each line of working/jobs.jsonl and each expected record as JSON, drop duration, and compare the rest exactly, whitespace inside strings included. Take the expected records from the dag_execution checkpoint 1 spec; the old probe output has none. 3. Write the 19 saved 7 December submissions to a new list file. 4. In WSL, from the repository root: sh follow-up/fyld-queue/path-guard/probe.sh <list> > kept-data/<new file>. 5. Add a manifest line. 6. Commit.
