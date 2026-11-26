---
id: "39"
title: Refresh status after an interrupted board publication
status: done
session: 01a21999-e9cb-73d3-a5ec-394dfb42b9de
files:
  - harness/task-system/session-page.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_session_page_changes.js
created: 2026-11-26
---
# Refresh status after an interrupted board publication

## Goal

Detect changed queue inputs on the next status check without loading the full session page or unchanged source files.

## Plan

1. Check input metadata before reusing the cached status. 2. Exercise an interrupted stage update and a legacy goal edit. 3. Run the harness regression tests and include the fix in both comparison archives.

## Files

- harness/task-system/queue.js (+4 -4, 622 lines)
- harness/task-system/session-page.js (+25 -8, 140 lines)
- harness/task-system/tests/test_session_page_changes.js (+14 -1, 92 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 306 passed with 0 failures. Status recovered an unpublished stage and a legacy goal edit in the focused fixture.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.47 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 105 words
- repo structure, begin → now: code files 303; lines 44,803 → 44,833; median length 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 309; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Measure the change with the contained scored cases when the owner releases the run.
