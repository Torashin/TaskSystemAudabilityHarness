---
id: "61"
title: Refresh the queue at fresh session startup
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - harness/task-system/queue-archive.js
  - harness/task-system/queue-check.js
  - harness/task-system/queue.js
  - harness/task-system/session-page.js
  - harness/task-system/board-context.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_fresh_queue_session.js
  - harness/task-system/tests/test_session_page_changes.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/HOWTO.md
  - README.md
  - FINDINGS.md
  - harness/task-system/tests/test_queue_integrity.js
created: 2026-11-27
---
# Refresh the queue at fresh session startup

## Goal

Keep the current queue plan in SESSION.md and archive old board material at a fresh start.

## Plan

1. Reproduce stale startup context and the crowded queue. 2. Refresh the page and archive completed items while preserving live work. 3. Test startup, resume and dependencies.

## Files

- FINDINGS.md (+7 -0, 859 lines)
- README.md (+5 -5, 268 lines)
- harness/scripts/hooks/lean-session-note.js (+12 -15, 33 lines)
- harness/skills/experiment-queue/SKILL.md (+5 -4, 65 lines)
- harness/task-system/board-context.js (+4 -5, 139 lines)
- harness/task-system/lean.js (+2 -1, 357 lines)
- harness/task-system/queue-archive.js (+57 -0, 57 lines)
- harness/task-system/queue-check.js (+15 -3, 64 lines)
- harness/task-system/queue.js (+63 -42, 691 lines)
- harness/task-system/session-page.js (+20 -11, 150 lines)
- harness/task-system/tests/test_board_context.js (+4 -2, 147 lines)
- harness/task-system/tests/test_fresh_queue_session.js (+83 -0, 83 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 527 lines)
- harness/task-system/tests/test_lean_hooks.js (+4 -4, 185 lines)
- harness/task-system/tests/test_queue_integrity.js (+12 -11, 313 lines)
- harness/task-system/tests/test_session_page_changes.js (+8 -4, 96 lines)

## Checked

- `node --test test_fresh_queue_session.js test_session_page_changes.js test_lean_flow.js test_lean_hooks.js -> 54 passed; git diff --check -> clean`
- cost: 12 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_fresh_queue_session.js::fresh startup rebuilds SESSION.md around the current plan and archives legacy plans and stage notes, harness/task-system/tests/test_fresh_queue_session.js::startup moves completed and skipped queue files out of the active folder and keeps dependency proofs, harness/task-system/tests/test_fresh_queue_session.js::a fresh session leaves another session’s claim and task intact and only an explicit resume gives its task context, harness/task-system/tests/test_lean_hooks.js::session note names the open task on resume and leaves finished history on the board, harness/task-system/tests/test_queue_integrity.js::the current plan and change reach the page, brief and compaction note with past decisions available in the brief, harness/task-system/tests/test_session_page_changes.js::status repairs a saved stage after an interrupted publication and observes a session plan edit
- new duplicate blocks: 0
- complexity share (functions over 10): 0.45 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 501 words: bold-labels "3 items"
- repo structure, begin → now: code files 331 → 333; lines 47,447 → 47,633; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691 → 3,689; internal imports 346 → 350; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The report watcher and fast smoke runs will use task 62 on this branch.
