---
id: "58"
title: Help fresh queue workers join and take over
status: done
session: 01a21ddd-34bd-7903-bddb-517ec05253cb
files:
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_board_context.js
created: 2026-11-27
---
# Help fresh queue workers join and take over

## Goal

Fresh workers use current queue status and can find the join, takeover, pause and release commands.

## Plan

1. Point fresh sessions to live queue status and make queue help work. 2. Test a release after startup and a paused takeover in an isolated install. 3. Merge into dev, render the installed harness and check the live commands.

## Files

- docs/current-harness-comparison.md (+39 -0, 39 lines)
- harness/scripts/hooks/lean-session-note.js (+1 -1, 36 lines)
- harness/task-system/lean.js (+1 -0, 353 lines)
- harness/task-system/queue.js (+23 -9, 646 lines)
- harness/task-system/tests/test_board_context.js (+24 -2, 145 lines)
- harness/task-system/tests/test_lean_hooks.js (+1 -1, 185 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 325 passed, 2 history-only skips. node tools/validate.cjs -> 21 passed. Isolated Haiku fresh-peer and takeover cases -> the peer joined after release and finished its own claim. Both takeovers kept the hold and peer claims. One replaced the ended lane and one joined and wrote a stage note.`
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.45 (was 0.42)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 465 words
- repo structure, last commit → now: code files 330; lines 47,220 → 47,257; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The earlier live benchmark has no timely acknowledgement of the instruction to finish the current run and wait.
