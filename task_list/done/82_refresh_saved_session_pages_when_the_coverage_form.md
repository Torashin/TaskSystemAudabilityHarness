---
id: "82"
title: Refresh saved session pages when the coverage format changes
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
files:
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_session_page_changes.js
created: 2026-11-29
---
# Refresh saved session pages when the coverage format changes

## Goal

An existing cached board should show the corrected token coverage on its first status read after installation.

## Plan

1. Mark the page index format. 2. Rebuild an old index once, then verify unchanged reads reuse it.

## Files

- harness/task-system/session-page.js (+3 -2, 160 lines)
- harness/task-system/tests/test_session_page_changes.js (+15 -0, 111 lines)

## Checked

- `node --test task-system/tests/test_session_page_changes.js -> 5 passed in 3.1 s. An old index rebuilt on its first read. The next read reused the saved index.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_session_page_changes.js::an older cached page rebuilds once even if no queue files changed
- new duplicate blocks: 0
- complexity share (functions over 10): 0.45 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 82 words
- repo structure, begin → now: code files 357; lines 50,231 → 50,257; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 403; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
