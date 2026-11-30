---
id: "91"
title: Repeat the deciding comparison in reverse order
usage_receipt: f9194d760cc4b60ced8b0377a76b974429cbe041c6fcfc6ef7aebcad74efa06d
status: done
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
item: reverse
files:
  - follow-up/fyld-queue/decision/reverse.json
  - follow-up/fyld-queue/decision/reverse-repair.json
  - follow-up/fyld-queue/decision/reverse-research.json
  - follow-up/fyld-queue/decision.cjs
  - follow-up/fyld-queue/decision.test.cjs
  - follow-up/fyld-queue/decision/queue-hybrid.json
  - task_list/queue/RULES.md
  - follow-up/fyld-queue/decision/gpt-readiness.json
  - follow-up/fyld-queue/gpt-profile.cjs
  - follow-up/fyld-queue/gpt-session.cjs
  - follow-up/fyld-queue/gpt-decision.cjs
  - follow-up/fyld-queue/gpt-decision.test.cjs
  - follow-up/fyld-queue/decision/gpt-queue.json
  - follow-up/fyld-queue/decision/gpt-research.json
  - follow-up/fyld-queue/gpt-rpc.cjs
  - follow-up/fyld-queue/decision/gpt/queue.json
  - follow-up/fyld-queue/decision/gpt/research.json
  - follow-up/fyld-queue/gpt-readiness.cjs
  - follow-up/fyld-queue/gpt-research-identity.cjs
created: 2026-11-30
---
# Repeat the deciding comparison in reverse order

## Goal

One run per setup cannot separate a setup from run-to-run spread. Repeat the pair that decides each recommendation in the opposite order, inside the budget.

## Plan

1. Name the deciding pair from the results so far. 2. node follow-up/fyld-queue/decision.cjs --run reverse. 3. Report both orders side by side.

## Files

- follow-up/fyld-queue/decision.cjs (+12 -4, 233 lines)
- follow-up/fyld-queue/decision/gpt-readiness.json (+1641 -0, 1641 lines)
- follow-up/fyld-queue/decision/gpt/queue.json (+2272 -0, 2272 lines)
- follow-up/fyld-queue/decision/gpt/research.json (+5826 -0, 5826 lines)
- follow-up/fyld-queue/decision/reverse-repair.json (+428 -0, 428 lines)
- follow-up/fyld-queue/decision/reverse.json (+802 -0, 802 lines)
- follow-up/fyld-queue/gpt-decision.cjs (+208 -0, 208 lines)
- follow-up/fyld-queue/gpt-decision.test.cjs (+105 -0, 105 lines)
- follow-up/fyld-queue/gpt-profile.cjs (+118 -0, 118 lines)
- follow-up/fyld-queue/gpt-readiness.cjs (+142 -0, 142 lines)
- follow-up/fyld-queue/gpt-research-identity.cjs (+6 -0, 6 lines)
- follow-up/fyld-queue/gpt-rpc.cjs (+64 -0, 64 lines)
- follow-up/fyld-queue/gpt-session.cjs (+157 -0, 157 lines)

## Checked

- `node gpt-decision.cjs --run queue hybrid-lean 2 -> completed, 35 requests; node gpt-decision.cjs --run queue superpowers-audit 2 -> completed, 58 requests`
- verdict: measured; result follow-up/fyld-queue/decision/gpt/queue.json sha256 1eb295125393; row in task_list/results.jsonl. Commit follow-up/fyld-queue/decision/gpt/queue.json with the work: an item that needs this result starts once it is committed
- cost: 407 min from begin to finish; Claude tokens priced as 9,295,596 input tokens (input ×1: 444; cache write ×1.25: 0, ×2: 506,639; cache read ×0.1: 70,238,288; output ×5: 251,609); 2 sessions
- tests the diff adds: follow-up/fyld-queue/gpt-decision.test.cjs::GPT rates apply once to each disjoint token category, including cached writes, follow-up/fyld-queue/gpt-decision.test.cjs::a resumed role charges only new usage, and repeated meter events count once, follow-up/fyld-queue/gpt-decision.test.cjs::a steer stays in the active turn and waits for its own acknowledgement, follow-up/fyld-queue/gpt-decision.test.cjs::only the fixture is writable and the comparator receives no candidate files, follow-up/fyld-queue/gpt-decision.test.cjs::the frozen walk and task CLI receive the same native Codex thread on research runs, follow-up/fyld-queue/gpt-decision.test.cjs::installed CLI dependencies resolve to the pinned staging tree on repeat use, follow-up/fyld-queue/gpt-decision.test.cjs::an interrupted legacy arm has a lower-bound meter and no scored results
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.61)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 180 words
- repo structure, begin → now: code files 367 → 385; lines 51,575 → 53,786; median length 92 → 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733 → 3,751; internal imports 414 → 465; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Lean hybrid and Superpowers research repeat 2 in reverse order, about 0.098 dollars.
