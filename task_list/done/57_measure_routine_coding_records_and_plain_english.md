---
id: "57"
title: Measure routine coding, records and plain English
status: done
session: ac97060d-5191-4979-9249-691df5dd3579
item: coding
files:
  - follow-up/study-007/results/coding.json
  - follow-up/study-007/README.md
created: 2026-11-27
---
# Measure routine coding, records and plain English

## Goal

Choose candidates that solve and document ordinary work at an acceptable cost.

## Plan

Run two delivery, two ordinary and two concurrent cases per new setup on the frozen Study 6 inputs. Check all roles, tests, peer work and maintenance. Give finalists and stock the same blind multi-file task. Save coding.json.

## Files

- follow-up/study-007/README.md (+17 -0, 71 lines)
- follow-up/study-007/results/coding.json (+788 -0, 788 lines)

## Checked

- `node follow-up/study-007/coding.cjs run study7-coding-candidate-01 -> 6/6 cases completed with complete meters; coding cases 3,731,810 raw tokens against the 3,737,430 target; fix, regression test and maintenance 4/4; reader evidence 0/4`
- verdict: measured; result follow-up/study-007/results/coding.json sha256 598130721c3f; row in task_list/results.jsonl. Commit follow-up/study-007/results/coding.json with the work: an item that needs this result starts once it is committed
- cost: 16 min from begin to finish; Claude tokens priced as 650,437 input tokens (input ×1: 78; cache write ×1.25: 0, ×2: 59,653; cache read ×0.1: 4,063,083; output ×5: 24,949); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 252 words
- repo structure, begin → now: code files 330; lines 47,220; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The target margin is 5,620 tokens, smaller than the reader spread of 134,989 to 417,530 in one arm, so a repeat could miss it. The frozen reader grade counts module names in commands and readers' own temp files as unresolved citations; whether to change that grader is the owner's call. The ECC arm, the multi-file handover task, endurance and decision stay unreleased.
