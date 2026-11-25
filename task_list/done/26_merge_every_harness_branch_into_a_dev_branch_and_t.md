---
id: "26"
title: Merge every harness branch into a dev branch and test it
status: done
session: 50514c70-40a7-49eb-b412-e40f5a7327cc
files:
  - harness/checks/duplicates.cjs
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/README.md
  - task_list/README.md
  - harness/tools/validate.cjs
created: 2026-11-25
---
# Merge every harness branch into a dev branch and test it

## Goal

One branch, dev, holds harness-portable-measurable, audit-fixes (tasks 23-24), board-ignored (task 25) and queue-runner (tasks 18-20), with every conflict resolved and the full harness suite passing, ready to run live on this PC before main and origin

## Plan

1. Commit audit-fixes. 2. dev from harness-portable-measurable in its own worktree. 3. Merge audit-fixes, board-ignored (record 23 becomes 25), queue-runner. 4. Resolve conflicts: keep audit-fixes' whole-tree duplicates.cjs, combine lean.js, run.cjs, test_lean_checks.js and harness/README.md. 5. Full harness tests and validate.cjs.

## Files

- harness/tools/validate.cjs (+2 -2, 193 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 265 tests, 263 pass, 0 fail, 2 skipped (need tagged history); node tools/validate.cjs -> pass, 21 checks (failed before the fix: queue-runner's task 18 changed the stop rule to once per reminder and left validate.cjs expecting every other stop; queue-runner alone fails it too)`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 145 words
- repo structure, last commit → now: code files 287; lines 42,696; median length 94; 90th percentile length 309; over 400 lines 23; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 272; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Merge dev into main and push to origin after it has run live on this PC. The merge resolutions are in commit 5c31bad, so Files below lists only what changed after it.
