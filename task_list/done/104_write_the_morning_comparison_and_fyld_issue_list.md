---
id: "104"
title: Write the morning comparison and FYLD issue list
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: overnight-report
files:
  - kept-data/2026-12-04-overnight.md
  - kept-data/MANIFEST.md
  - PLAN.md
created: 2026-12-04
---
# Write the morning comparison and FYLD issue list

## Goal

Close the overnight screen with a plain-English decision. Name the exact candidate commit worth final benchmarking, or record why none qualifies. Commit the report and its ledger citation so the final stage can use them.

## Plan

1. Run this at the end of the overnight window, or as soon as further overnight stages cannot run. Read receipts only and preserve missing results. 2. Report by setup, workload and repeat: accepted jobs, cost and raw tokens per accepted job, requests, seconds, tested code quality, extra layers with caller evidence and reader comprehension. Reconcile spend and all attempts. 3. Give all 27 FYLD issues and READ1 an outcome with an evidence path or a specific gap. Link each selected patch to its check. Recommend a workload only under the PLAN.md decision rule. Leave candidate selection for owner review.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-04-overnight.md (+61 -0, 61 lines)
- kept-data/MANIFEST.md (+1 -0, 10 lines)

## Checked

- `Node checked all 28 issue rows, every report link, six kept-data hashes and the two control receipts and eight modified hooks -> all matched`
- verdict: measured; result kept-data/2026-12-04-overnight.md sha256 ff4d3ef98132; row in task_list/results.jsonl. Commit kept-data/2026-12-04-overnight.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 731 words: same-opening "the"
- repo structure, last commit → now: code files 397; lines 55,271; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 509; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Native review of both frozen dispatchers is needed for the comparison. Final SlopCodeBench and queue benchmarks wait for evidence and owner selection.
