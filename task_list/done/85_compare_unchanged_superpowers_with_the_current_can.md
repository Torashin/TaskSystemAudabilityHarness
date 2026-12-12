---
id: "85"
title: Compare unchanged Superpowers with the current candidate on the three-job coding queue
status: done
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
item: coding-pair
files:
  - follow-up/fyld-queue/decision.cjs
  - follow-up/fyld-queue/decision.test.cjs
  - follow-up/fyld-queue/decision/coding-pair.json
  - task_list/queue/RULES.md
  - follow-up/fyld-queue/decision-lines.cjs
  - follow-up/fyld-queue/benchmark.cjs
  - follow-up/fyld-queue/decision-trace.cjs
  - follow-up/fyld-queue/decision-trace.test.cjs
created: 2026-11-30
---
# Compare unchanged Superpowers with the current candidate on the three-job coding queue

## Goal

Measure both setups on the same three jobs with the same model, effort, fixture, grader and a 600-second limit. Expect the candidate to need more requests. Learn how many, and where.

## Plan

1. Pin candidate 69f07ff and Superpowers 22f0b46 in the runner. 2. node follow-up/fyld-queue/decision.cjs --run coding-pair (order: superpowers, candidate). 3. Save requests, cache reads, raw tokens, dollars, seconds, turns and the 75 hidden checks to follow-up/fyld-queue/decision/coding-pair.json.

## Files

- follow-up/fyld-queue/benchmark.cjs (+7 -5, 190 lines)
- follow-up/fyld-queue/decision-lines.cjs (+33 -0, 33 lines)
- follow-up/fyld-queue/decision-trace.cjs (+81 -0, 81 lines)
- follow-up/fyld-queue/decision-trace.test.cjs (+45 -0, 45 lines)
- follow-up/fyld-queue/decision.cjs (+223 -0, 223 lines)
- follow-up/fyld-queue/decision.test.cjs (+78 -0, 78 lines)
- follow-up/fyld-queue/decision/coding-pair.json (+286 -0, 286 lines)

## Checked

- `node follow-up/fyld-queue/decision.cjs --run coding-pair queue superpowers,candidate 1 -> both arms 75/75 hidden checks with complete meters; node --test follow-up/fyld-queue/decision.test.cjs follow-up/fyld-queue/decision-trace.test.cjs follow-up/fyld-queue/benchmark.test.cjs -> 15 passed in under 2 s`
- verdict: measured; result follow-up/fyld-queue/decision/coding-pair.json sha256 c1bd039021ce; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/coding-pair.json with the work: an item that needs this result starts once it is committed
- cost: 20 min from begin to finish; Claude tokens priced as 1,993,348 input tokens (input ×1: 82; cache write ×1.25: 0, ×2: 126,416; cache read ×0.1: 13,420,087; output ×5: 79,685); 1 session
- tests the diff adds: follow-up/fyld-queue/decision-trace.test.cjs::a command is labelled by what it does, follow-up/fyld-queue/decision-trace.test.cjs::a trace is counted by request, with repeated checks and failed commits visible, follow-up/fyld-queue/decision.test.cjs::each assignment arm adds one line to the arm before it, follow-up/fyld-queue/decision.test.cjs::a complete meter charges the native dollars and an incomplete one charges the fitted lower bound, follow-up/fyld-queue/decision.test.cjs::a stage row counts requests and finished turns per role and needs every startup valid, follow-up/fyld-queue/decision.test.cjs::the hybrid assignment precedes only the first message of a new worker, owner or peer chat, follow-up/fyld-queue/decision.test.cjs::the research assignment stays compact and names the staged commands
- new duplicate blocks: 0
- complexity share (functions over 10): 0.7 (was 0.82)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 155 words
- repo structure, begin → now: code files 360 → 367; lines 50,881 → 51,570; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721 → 3,733; internal imports 404 → 414; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

One run per setup. The reverse-order repeat is item reverse. The candidate still ran a green test before finish --run on two jobs; item close-once tests that.
