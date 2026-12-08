---
id: "98"
title: Resolve installed hook paths under restricted Windows accounts
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
files:
  - harness/tools/render.cjs
  - harness/task-system/tests/test_install_profile.js
  - FINDINGS.md
created: 2026-12-08
---
# Resolve installed hook paths under restricted Windows accounts

## Goal

Both installed hooks can verify the active home without reading drive-root metadata.

## Plan

1. Reproduce both hook failures under the native guard. 2. Fix junction resolution and test both hook events. 3. Run the maintained checks in isolation.

## Files

- FINDINGS.md (+2 -0, 1039 lines)
- harness/task-system/tests/test_install_profile.js (+18 -7, 167 lines)
- harness/tools/render.cjs (+2 -1, 104 lines)

## Checked

- `node --test --test-name-pattern 'dedicated installs and hooks' harness/task-system/tests/test_install_profile.js -> passed with both providers and both active homes. The same test failed before the fix. Official SessionStart and UserPromptSubmit each returned 2 before the fix and 0 after in the Windows AppContainer with identical permissions. Maintained suite in a short checkout -> 440 passes, 2 history-only cases excluded. node tools/validate.cjs -> 21 checks passed.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.33 (was 0.33)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 137 words
- repo structure, last commit → now: code files 401; lines 54,134 → 54,146; median length 90; 90th percentile length 271; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,758; internal imports 489; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 27 files)

## Left over

Release and paid comparisons stay with the owner.
