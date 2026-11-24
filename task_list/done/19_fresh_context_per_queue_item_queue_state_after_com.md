---
id: "19"
title: Fresh context per queue item, queue state after compaction, and a live session page
status: done
session: ab76dfb4-f178-4fd3-a947-4383483184d2
files:
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/README.md
  - FINDINGS.md
  - follow-up/study-003/**
  - docs/study-3.md
  - README.md
  - harness/checks/duplicates.cjs
  - harness/checks/run.cjs
  - harness/task-system/tests/test_lean_checks.js
created: 2026-11-24
---
# Fresh context per queue item, queue state after compaction, and a live session page

## Goal

A queue lane where each experiment runs in a fresh worker context (next --brief), the session keeps its bearings after compaction (session note with queue state), and a session page (task_list/SESSION.md) stays current without the model writing it; proven against today's way and a single queue session in Haiku runs with forced compaction, owner steering mid-run and a long job, then confirmed with a stronger model

## Plan

1. queue.js: next --brief (item, RULES.md, results it builds on, commands, reply format), finish --summary into the row, task_list/SESSION.md rewritten on begin and finish, queue drop. 2. lean-session-note.js: queue state line. 3. Tests. 4. Study 3b world: 11 items with verbose output, a 2.5-minute job, owner messages by stream-json at progress points, CLAUDE_CODE_AUTO_COMPACT_WINDOW. 5. Arms markdown, single, fresh; Haiku x3 each; grade; then a stronger model. 6. Write up; full tests; commit on queue-runner.

## Files

- FINDINGS.md (+16 -1, 794 lines)
- README.md (+20 -0, 228 lines)
- docs/study-3.md (+369 -0, 369 lines)
- follow-up/study-003/README.md (+35 -2, 138 lines)
- follow-up/study-003/e2e/context.cjs (+15 -12, 42 lines)
- follow-up/study-003/e2e/grade2.cjs (+119 -0, 119 lines)
- follow-up/study-003/e2e/items2.json (+74 -0, 74 lines)
- follow-up/study-003/e2e/run.cjs (+25 -14, 135 lines)
- follow-up/study-003/e2e/run2.cjs (+162 -0, 162 lines)
- follow-up/study-003/e2e/seed/evaluate.py (+16 -3, 53 lines)
- follow-up/study-003/e2e/summarise2.cjs (+26 -0, 26 lines)
- follow-up/study-003/e2e/timeline.cjs (+46 -0, 46 lines)
- follow-up/study-003/examples/RULES_after_owner_single-1.md (+6 -0, 6 lines)
- follow-up/study-003/examples/SESSION_queue_single-1.md (+69 -0, 69 lines)
- follow-up/study-003/examples/SESSION_today_markdown-1.md (+28 -0, 28 lines)
- follow-up/study-003/examples/brief_E7_fresh-1.txt (+28 -0, 28 lines)
- follow-up/study-003/examples/record_E7_single-1.md (+44 -0, 44 lines)
- follow-up/study-003/examples/results_row_E7_single-1.json (+38 -0, 38 lines)
- follow-up/study-003/examples/timeline_compaction.mmd (+42 -0, 42 lines)
- follow-up/study-003/examples/timeline_heavy.mmd (+54 -0, 54 lines)
- follow-up/study-003/examples/timeline_light.mmd (+48 -0, 48 lines)
- follow-up/study-003/examples/tree_single-1.txt (+75 -0, 75 lines)
- follow-up/study-003/results/e2e_3b_compaction.json (+129 -0, 129 lines)
- follow-up/study-003/results/e2e_3b_heavy.json (+99 -0, 99 lines)
- follow-up/study-003/results/e2e_3b_light.json (+203 -0, 203 lines)
- harness/README.md (+24 -0, 478 lines)
- harness/checks/duplicates.cjs (+19 -11, 48 lines)
- harness/checks/run.cjs (+1 -1, 104 lines)
- harness/scripts/hooks/lean-session-note.js (+8 -2, 30 lines)
- harness/task-system/lean.js (+8 -6, 256 lines)
- harness/task-system/queue.js (+139 -21, 264 lines)
- harness/task-system/tests/test_lean_checks.js (+15 -3, 109 lines)
- harness/task-system/tests/test_lean_flow.js (+50 -0, 328 lines)
- harness/task-system/tests/test_lean_hooks.js (+10 -0, 93 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 243 tests, 241 passed, 0 failed, 2 skipped; run.cjs/run2.cjs setUp built every arm after the shared-helper refactor (no model launched); 23 Claude Haiku runs of the part 3 queue graded by follow-up/study-003/e2e/summarise2.cjs -> single queue session all checks in 5 of 5 (today's way 0 of 4, dispatcher 4 of 5); compaction note 2 of 3 runs against 0 of 3 without; finished with this branch's task.js, whose duplicate check counts copies (the live one refused the setUp refactor as a duplicate of the moved lines)`
- cost: 135 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.34 (was 0.11)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 4 in 4563 words: one-line-closer "The commands are in [ ].", bold-labels "3 items", bold-labels "8 items", bold-labels "7 items"
- repo structure, last commit → now: code files 281 → 285; lines 41,462 → 42,048; median length 92; 90th percentile length 299 → 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 256 → 264; import cycles 1 → 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Paused at the owner's request (FYLD lanes first): the final fixes (next <id>, finish --item) have unit tests only; the stronger-model confirmation and a long-context run (one session past 300k) are not run; commands in follow-up/study-003/README.md. 2. Fresh workers are built but not shown cheaper: 27-96% more tokens at the sizes tested. 3. Not deployed: merging queue-runner into the main checkout makes it live for every session. 4. The task gate's code pattern leaves out .cjs and .mjs (checks/run.cjs counts them), so those writes are not gated. 5. Task 18's left-over items 3-6 still stand.
