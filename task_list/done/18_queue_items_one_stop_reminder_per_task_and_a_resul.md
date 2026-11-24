---
id: "18"
title: Queue items, one stop reminder per task, and a results row per experiment
status: done
session: ab76dfb4-f178-4fd3-a947-4383483184d2
files:
  - harness/tools/dispatch.cjs
  - harness/task-system/report.js
  - harness/task-system/task.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_stop_once.js
  - harness/task-system/tests/test_report.js
  - harness/task-system/tests/test_queue.js
  - harness/README.md
  - FINDINGS.md
  - follow-up/study-003/**
  - harness/task-system/tests/test_lean_flow.js
created: 2026-11-24
---
# Queue items, one stop reminder per task, and a results row per experiment

## Goal

Long unattended lanes: the stop reminder shows once per open task, not every other turn end; a queue of items in task_list/queue/ with task.js next, begin --from and finish --verdict writing task_list/results.jsonl; proven by replaying FYLD's recorded stops and by Haiku end-to-end runs against today's QUEUE.md way

## Plan

1. Stop gate: keep the refusal record while the same reminder repeats (dispatch.cjs); report counts sessions, not give-ups; tests. 2. queue.js: queue add, next, begin --from, finish --verdict/--result appending results.jsonl; routes in task.js; tests. 3. Replay FYLD Lane 2's recorded Stop events through the old (a9d5930) and new dispatcher. 4. Toy experiment queue; Haiku runs: today's QUEUE.md way against the queue commands, graded by script. 5. FINDINGS.md and harness README; full harness tests; commit on branch queue-runner, not deployed.

## Files

- FINDINGS.md (+13 -0, 779 lines)
- follow-up/study-003/README.md (+105 -0, 105 lines)
- follow-up/study-003/e2e/context.cjs (+39 -0, 39 lines)
- follow-up/study-003/e2e/fillers.cjs (+29 -0, 29 lines)
- follow-up/study-003/e2e/grade.cjs (+118 -0, 118 lines)
- follow-up/study-003/e2e/items.json (+47 -0, 47 lines)
- follow-up/study-003/e2e/run.cjs (+124 -0, 124 lines)
- follow-up/study-003/e2e/seed/detect.py (+18 -0, 18 lines)
- follow-up/study-003/e2e/seed/evaluate.py (+40 -0, 40 lines)
- follow-up/study-003/e2e/seed/make_data.py (+28 -0, 28 lines)
- follow-up/study-003/e2e/summarise.cjs (+23 -0, 23 lines)
- follow-up/study-003/replay_stops.cjs (+76 -0, 76 lines)
- follow-up/study-003/results/e2e_haiku.json (+433 -0, 433 lines)
- follow-up/study-003/results/replay_stops.json (+20 -0, 20 lines)
- harness/README.md (+17 -0, 454 lines)
- harness/task-system/lean.js (+20 -7, 254 lines)
- harness/task-system/queue.js (+146 -0, 146 lines)
- harness/task-system/report.js (+3 -2, 183 lines)
- harness/task-system/task.js (+1 -1, 942 lines)
- harness/task-system/tests/test_lean_flow.js (+65 -0, 278 lines)
- harness/task-system/tests/test_stop_once.js (+19 -3, 78 lines)
- harness/tools/dispatch.cjs (+17 -13, 286 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 238 tests, 236 passed, 0 failed, 2 skipped (baseline 234, 232, 0, 2); test_lean_flow.js after moving the queue tests in -> 20 passed; node follow-up/study-003/replay_stops.cjs on FYLD Lane 2's hook log -> old copy 150 and 142 refusals (as logged), new copy 25 and 13; 18 Claude Haiku runs graded by follow-up/study-003/e2e/summarise.cjs -> final queue version all 13 checks in 6 of 6, today's QUEUE.md way in 2 of 6`
- cost: 37 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.52 (was 0.58)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 1 in 1737 words: bold-labels "4 items"
- over 800 lines, not grown: harness/task-system/task.js (942, was 942)
- repo structure, last commit → now: code files 271 → 281; lines 40,722 → 41,462; median length 94 → 92; 90th percentile length 309 → 299; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 249 → 256; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Not deployed: on this PC harness/ in the main checkout is the live harness, so merging branch queue-runner deploys it to every running session (owner's call). 2. Fresh context per experiment (subagent or claude -p per queue item) not built or tested; the largest cost lever in FYLD's transcripts (median step re-sent about 405k tokens). 3. Lane-prompt rules from the research (never ask the owner while unattended, stall timeouts, a held-out recording, a measured noise floor) belong in FYLD_research's QUEUE.md, not the harness. 4. FYLD's QUEUE.md is not migrated to task_list/queue/. 5. The duplicate check still refuses 6 repeated import lines (finish refused this task once for that; FYLD saw 7 of 16 refusals on such boilerplate); not changed here. 6. Task 17's left-over items still stand.
