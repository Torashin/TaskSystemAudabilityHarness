---
id: "106"
title: Make the final deployment decision on two benchmarks
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: final-benchmark
files:
  - kept-data/2026-12-05-final-qualification.json
  - kept-data/MANIFEST.md
  - kept-data/2026-12-05-final-evidence.zip
created: 2026-12-05
---
# Make the final deployment decision on two benchmarks

## Goal

Compare the nominated candidate with deployed Fyld on normal coding and live queue orchestration as the final test before a deployment decision.

Adopt if: The candidate passes the official coding checkpoint and the required queue controls, preserves deployed quality, and supports the token-efficiency claim on complete matched receipts. Missing critical evidence keeps deployment on hold.

## Plan

1. Read the committed morning report and confirm the nominated commit matches it. Finish the required release checks on that revision first. Pin both profiles, model, effort, inputs, graders, repeat order, available time and spend. 2. Run SlopCodeBench dag_execution checkpoint 1 as an ordinary coding request in clean checkouts. Replay the 33 official checks independently. 3. Run the existing 12-control owner-steered research queue on both profiles. Observe holds, reordering, cancellation, restart and dependency edges as work starts. Reproduce committed, cited results from a fresh checkout. 4. Record both grades, raw tokens per accepted job, dollars, time, code quality and reader handover. Use the final benchmark rules in PLAN.md. Give a deploy, hold or reject recommendation for that exact commit.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-05-final-evidence.zip (+0 -0, 0 lines)
- kept-data/2026-12-05-final-qualification.json (+278 -0, 278 lines)
- kept-data/MANIFEST.md (+2 -0, 14 lines)

## Checked

- `node --test and tagged reruns -> candidate 429/429 and deployed 396/396. node tools/validate.cjs -> 23/23 each. Matched CLI queue cases -> 10/10 and 9/10. Official DAG grader -> reference 33/33 and empty 0/33. Verified 18 archived receipts.`
- verdict: inconclusive (adopt if: The candidate passes the official coding checkpoint and the required queue controls, preserves deployed quality, and supports the token-efficiency claim on complete matched receipts. Missing critical evidence keeps deployment on hold.); result kept-data/2026-12-05-final-qualification.json sha256 6f61c9266b52; row in task_list/results.jsonl. Commit kept-data/2026-12-05-final-qualification.json with the work: an item that needs this result starts once it is committed
- cost: 12 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 322 words
- repo structure, last commit → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Final-live-pair holds the two matched workloads and reverse repeat. Both native hook checks must pass. Whole-job tokens, code quality and live owner control are unmeasured.
