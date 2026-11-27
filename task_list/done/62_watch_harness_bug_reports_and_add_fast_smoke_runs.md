---
id: "62"
title: Watch harness bug reports and add fast smoke runs
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - tools/watch-harness-bugs.cjs
  - tools/harness-bug-watcher.test.cjs
  - harness/task-system/tests/test_fast_scenarios.js
  - .github/workflows/harness.yml
  - README.md
  - FINDINGS.md
created: 2026-11-27
---
# Watch harness bug reports and add fast smoke runs

## Goal

Turn report changes into reviewable use cases and check coding and queue behavior quickly.

## Plan

1. Write and run watcher and smoke tests. 2. Implement report watching and record context budgets. 3. Run the complete suite and validate the isolated harness.

## Files

- .github/workflows/harness.yml (+1 -1, 55 lines)
- FINDINGS.md (+6 -0, 865 lines)
- README.md (+23 -0, 291 lines)
- harness/task-system/tests/test_fast_scenarios.js (+67 -0, 67 lines)
- tools/harness-bug-watcher.test.cjs (+44 -0, 44 lines)
- tools/watch-harness-bugs.cjs (+81 -0, 81 lines)

## Checked

- `node --test tools/harness-bug-watcher.test.cjs harness/task-system/tests/test_fast_scenarios.js -> 4 passed; the running watcher generated 4 new use cases; git diff --check -> clean`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_fast_scenarios.js::smoke coding: a failing calculation is fixed, tested and recorded, harness/task-system/tests/test_fast_scenarios.js::smoke queue: hold, release, claim and finish one measured stage, tools/harness-bug-watcher.test.cjs::watching seeds existing reports and queues each new or changed entry once, tools/harness-bug-watcher.test.cjs::the live watcher picks up an atomic save after recording the earlier issues
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 278 words: same-opening "the"
- repo structure, begin → now: code files 333 → 336; lines 47,633 → 47,825; median length 92 → 90; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 350 → 353; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Review and test issues 8 through 11 before publishing the branch.
