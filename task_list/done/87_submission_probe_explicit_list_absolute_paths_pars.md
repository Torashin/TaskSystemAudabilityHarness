---
id: "87"
title: Submission probe: explicit list, absolute paths, parsed job records
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-probe
files:
  - follow-up/fyld-queue/path-guard/probe.sh
  - follow-up/fyld-queue/path-guard/jobs.jsonl
  - follow-up/fyld-queue/path-guard/compare-jobs.py
  - follow-up/fyld-queue/path-guard/probe-dec7.txt
  - kept-data/2026-12-07-path-guard-jobs-probe.txt
  - kept-data/MANIFEST.md
  - follow-up/fyld-queue/path-guard/test_compare_jobs.py
  - .gitattributes
created: 2026-12-07
---
# Submission probe: explicit list, absolute paths, parsed job records

## Goal

Judge a public coding submission by its observable output, including the worked example's job records (PLAN.md Step 2).

Adopt if: started by a relative path, it gives the same exit codes as kept-data/2026-12-07-path-guard-probe.txt for the 19 runs (3 path-guard rejections, 17 unsuccessful exits) and reports a job-record difference for candidate runs 2 and 7

## Plan

1. Change follow-up/fyld-queue/path-guard/probe.sh to take the submission list file as its first argument and set its own folder with cd "$(dirname "$0")" && pwd. 2. For the worked example, parse each line of working/jobs.jsonl and each expected record as JSON, drop duration, and compare the rest exactly, whitespace inside strings included. Take the expected records from the dag_execution checkpoint 1 spec; the old probe output has none. 3. Write the 19 saved 7 December submissions to a new list file. 4. In WSL, from the repository root: sh follow-up/fyld-queue/path-guard/probe.sh <list> > kept-data/<new file>. 5. Add a manifest line. 6. Commit.

## Files

- .gitattributes (+6 -0, 6 lines)
- follow-up/fyld-queue/path-guard/compare-jobs.py (+35 -0, 35 lines)
- follow-up/fyld-queue/path-guard/jobs.jsonl (+5 -0, 5 lines)
- follow-up/fyld-queue/path-guard/probe-dec7.txt (+19 -0, 19 lines)
- follow-up/fyld-queue/path-guard/probe.sh (+20 -16, 25 lines)
- follow-up/fyld-queue/path-guard/test_compare_jobs.py (+56 -0, 56 lines)
- kept-data/2026-12-07-path-guard-jobs-probe.txt (+38 -0, 38 lines)
- kept-data/MANIFEST.md (+14 -1, 48 lines)

## Checked

- `python3 follow-up/fyld-queue/path-guard/test_compare_jobs.py -> 2 passed under Linux; sh follow-up/fyld-queue/path-guard/probe.sh follow-up/fyld-queue/path-guard/probe-dec7.txt -> 38 observations matched across 19 submissions, apart from the temporary directory name in one error; node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 436 passed and 2 skipped; node tools/validate.cjs -> 21 checks passed`
- verdict: adopted (adopt if: started by a relative path, it gives the same exit codes as kept-data/2026-12-07-path-guard-probe.txt for the 19 runs (3 path-guard rejections, 17 unsuccessful exits) and reports a job-record difference for candidate runs 2 and 7); result kept-data/2026-12-07-path-guard-jobs-probe.txt sha256 1a50f9f8a3b0; row in task_list/results.jsonl. Commit kept-data/2026-12-07-path-guard-jobs-probe.txt with the work: an item that needs this result starts once it is committed
- cost: 15 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/path-guard/test_compare_jobs.py::test_grades_each_line_of_the_worked_example, follow-up/fyld-queue/path-guard/test_compare_jobs.py::test_submission_cannot_consume_the_next_entry
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions)); approximate (python could not start)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 0 in 821 words
- repo structure, last commit → now: code files 376 → 378; lines 52,148 → 52,259; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

none
