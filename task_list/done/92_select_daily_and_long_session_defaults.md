---
id: "92"
title: Select daily and long-session defaults
usage_receipt: c39bfc743b93201f4488df62db2d8f9a35cbc77303df1d89b3a458bf42993825
status: done
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
item: decision
files:
  - follow-up/fyld-queue/decision-report.cjs
  - follow-up/fyld-queue/decision-report.test.cjs
  - follow-up/fyld-queue/decision/decision.json
created: 2026-11-30
---
# Select daily and long-session defaults

## Goal

Name the cheapest qualifying setup for each workflow and its rollback point.

## Plan

Report complete-job cost, missing meters, clarity, maintainability and evidence for each control. Record the recommendation for each workflow and the release decision in decision.md.

## Files

- follow-up/fyld-queue/decision-report.cjs (+172 -0, 172 lines)
- follow-up/fyld-queue/decision-report.test.cjs (+74 -0, 74 lines)
- follow-up/fyld-queue/decision/decision.json (+204 -0, 204 lines)

## Checked

- `node decision-report.cjs --gpt -> coding and research tables from receipts and grades`
- verdict: measured; result follow-up/fyld-queue/decision/decision.json sha256 d202006b478c; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/decision.json with the work: an item that needs this result starts once it is committed
- cost: 406 min from begin to finish; Claude tokens priced as 9,241,622 input tokens (input ×1: 442; cache write ×1.25: 0, ×2: 506,538; cache read ×0.1: 69,779,844; output ×5: 250,024); 2 sessions
- tests the diff adds: follow-up/fyld-queue/decision-report.test.cjs::usage rows keep the arm order and mark an incomplete meter as a lower bound, follow-up/fyld-queue/decision-report.test.cjs::a line is priced against the arm before it within the same run, follow-up/fyld-queue/decision-report.test.cjs::a job price includes failed jobs in spend and counts only independently accepted deliveries, follow-up/fyld-queue/decision-report.test.cjs::the common coding outcome and the audit extras are separate tables, follow-up/fyld-queue/decision-report.test.cjs::research rows report the twelve controls, the four named ones and the committed-evidence check
- new duplicate blocks: 0
- complexity share (functions over 10): 0.42 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 92 words
- repo structure, begin → now: code files 367 → 385; lines 51,575 → 53,786; median length 92 → 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733 → 3,751; internal imports 414 → 465; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The research reverse-order repeat could change the research choice; about 0.098 dollars. Deployment is a separate decision.
