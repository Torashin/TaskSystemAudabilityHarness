---
id: "26"
title: Merge every harness branch into a dev branch and test it
status: in_progress
session: 50514c70-40a7-49eb-b412-e40f5a7327cc
files:
  - harness/checks/duplicates.cjs
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/README.md
  - task_list/README.md
created: 2026-11-25
---
# Merge every harness branch into a dev branch and test it

## Goal

One branch, dev, holds harness-portable-measurable, audit-fixes (tasks 23-24), board-ignored (task 25) and queue-runner (tasks 18-20), with every conflict resolved and the full harness suite passing, ready to run live on this PC before main and origin

## Plan

1. Commit audit-fixes. 2. dev from harness-portable-measurable in its own worktree. 3. Merge audit-fixes, board-ignored (record 23 becomes 25), queue-runner. 4. Resolve conflicts: keep audit-fixes' whole-tree duplicates.cjs, combine lean.js, run.cjs, test_lean_checks.js and harness/README.md. 5. Full harness tests and validate.cjs.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
