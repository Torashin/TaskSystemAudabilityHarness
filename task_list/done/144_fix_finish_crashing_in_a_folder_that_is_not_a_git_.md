---
id: "144"
title: Fix finish crashing in a folder that is not a Git repository
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/checks/run.cjs
  - harness/README.md
  - harness/checks/baseline.cjs
created: 2026-12-22
---
# Fix finish crashing in a folder that is not a Git repository

## Goal

finish closes a task and records what it could not check when the folder has no Git repository

## Plan

1. Reproduce. 2. Fix the cause. 3. Add a test. 4. Full suite, commit, push, reinstall.

## Files

- harness/README.md (+5 -0, 688 lines)
- harness/checks/baseline.cjs (+4 -1, 59 lines)
- harness/checks/run.cjs (+1 -0, 124 lines)
- harness/task-system/lean.js (+2 -1, 441 lines)
- harness/task-system/tests/test_lean_flow.js (+13 -0, 603 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js in a clean worktree -> 535 tests, 532 pass, 2 skipped, 1 fail (smoke queue context budget, failed before this change too); validate.cjs -> pass; begin and finish in a folder without Git, ordinary task and queue item -> exit 0`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::begin and finish work in a folder that is not a Git repository
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.4)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 146 words
- repo structure, begin → now: code files 561; lines 74,779 → 74,797; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 936; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
