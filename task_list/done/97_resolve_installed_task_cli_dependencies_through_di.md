---
id: "97"
title: Resolve installed task CLI dependencies through directory junctions
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
files:
  - harness/task-system/task.js
  - harness/task-system/tests/test_install_profile.js
  - FINDINGS.md
created: 2026-12-08
---
# Resolve installed task CLI dependencies through directory junctions

## Goal

Both installed task commands can begin and finish a verified task when Node preserves junction paths.

## Plan

1. Reproduce begin and verified finish in fresh homes. 2. Resolve the CLI dependency paths and check both providers. 3. Run the maintained suite and validator.

## Files

- FINDINGS.md (+6 -0, 1037 lines)
- harness/task-system/task.js (+1 -1, 942 lines)
- harness/task-system/tests/test_install_profile.js (+21 -1, 156 lines)

## Checked

- `node --test --test-name-pattern 'preserved junctions' harness/task-system/tests/test_install_profile.js -> before the fix both installed paths failed at begin; after the fix both began and finished with an adopted check receipt. Documented test suite -> 440 passed, 2 skipped in a short scratch copy. In the long worktree 439 passed, 2 skipped and the queue smoke budget failed at 2181 bytes, exactly matching the unchanged base. node tools/validate.cjs -> 21 checks passed.`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_profile.js::fresh installed 
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.58)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 170 words
- over 800 lines, not grown: harness/task-system/task.js (942, was 942)
- repo structure, last commit → now: code files 401; lines 54,114 → 54,134; median length 90; 90th percentile length 271; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,758; internal imports 489; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 27 files)

## Left over

Release and any paid confirmation belong to the owner. The existing smoke byte limit depends on the checkout path length.
