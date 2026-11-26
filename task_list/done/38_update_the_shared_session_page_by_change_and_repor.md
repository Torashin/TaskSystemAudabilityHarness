---
id: "38"
title: Update the shared session page by change and report only new status
status: done
session: 01a21999-e9cb-73d3-a5ec-394dfb42b9de
files:
  - harness/task-system/queue.js
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_session_page_changes.js
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/lean.js
  - harness/task-system/queue-check.js
  - harness/task-system/tests/test_lean_flow.js
created: 2026-11-26
---
# Update the shared session page by change and report only new status

## Goal

Give the owner and workers one live session page with one update per change and a status command that avoids repeated full-page reads.

## Plan

1. Add targeted page writes, compact status changes and one-command updates. 2. Exercise legacy boards, concurrent writers, retries and unchanged reads. 3. Render and test the installed harness and move the FYLD progress rule to the verified page.

## Files

- harness/core/AGENTS.md (+1 -1, 59 lines)
- harness/skills/experiment-queue/SKILL.md (+6 -10, 61 lines)
- harness/task-system/lean.js (+2 -2, 334 lines)
- harness/task-system/queue-check.js (+4 -1, 52 lines)
- harness/task-system/queue.js (+57 -17, 622 lines)
- harness/task-system/session-page.js (+123 -0, 123 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 523 lines)
- harness/task-system/tests/test_session_page_changes.js (+79 -0, 79 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 305 passed with 0 failures. The focused 3 tests passed again after the duplicate import change.`
- cost: 13 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.4 (was 0.33)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 436 words
- repo structure, begin → now: code files 301 → 303; lines 44,558 → 44,803; median length 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 303 → 309; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Measure model-token savings with contained cases. Live research projects are outside the comparison.
