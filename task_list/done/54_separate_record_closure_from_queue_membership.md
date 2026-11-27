---
id: "54"
title: Separate record closure from queue membership
status: done
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
item: ownership
files:
  - harness/task-system/queue.js
  - harness/task-system/queue-claim.js
  - harness/task-system/lean.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/README.md
  - follow-up/study-007/**
created: 2026-11-27
---
# Separate record closure from queue membership

## Goal

Make closing a record, taking over a queue and leaving a queue distinct actions.

## Plan

Replay the eight saved close cases. Test close on a paused board, explicit takeover and explicit departure while a peer is working. Check the two target records, question, membership, ledger and peer claim. Save ownership.json.

## Files

- follow-up/study-007/ownership.cjs (+100 -0, 100 lines)
- follow-up/study-007/results/ownership.json (+261 -0, 261 lines)
- harness/README.md (+8 -0, 610 lines)
- harness/skills/experiment-queue/SKILL.md (+3 -1, 63 lines)
- harness/task-system/lean.js (+3 -2, 337 lines)
- harness/task-system/queue-claim.js (+4 -3, 97 lines)
- harness/task-system/queue.js (+20 -9, 633 lines)
- harness/task-system/tests/test_queue_claims.js (+23 -6, 138 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js (in harness/) -> 310 pass, 0 fail, 2 skipped (new: test_queue_claims.js 'queue leave removes only the leaving session; a peer keeps its lane, item and claim'); node follow-up/study-007/ownership.cjs -> candidate close keeps LANE, ask gate 0; takeover joins; leave removes only the leaver`
- verdict: adopted; result follow-up/study-007/results/ownership.json sha256 cc2179983182; row in task_list/results.jsonl. Commit follow-up/study-007/results/ownership.json with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens priced as 470,332 input tokens (input ×1: 24; cache write ×1.25: 0, ×2: 20,283; cache read ×0.1: 3,529,369; output ×5: 15,361); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.34 (was 0.37)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 270 words: bold-labels "3 items"
- repo structure, begin → now: code files 308 → 309; lines 45,183 → 45,313; median length 92 → 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 310; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The other 3 saved closures also lacked the follow-up question; deployed's ask gate refused it after adoption, but whether the fix recovers them needs a live run. After an explicit takeover of the paused board the ask gate still refuses questions, because other workers' taken items count as running: holds are for the endurance stage.
