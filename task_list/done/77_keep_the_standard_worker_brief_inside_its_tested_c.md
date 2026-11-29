---
id: "77"
title: Keep the standard worker brief inside its tested context budget
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
files:
  - harness/task-system/queue.js
created: 2026-11-29
---
# Keep the standard worker brief inside its tested context budget

## Goal

The complete smoke queue must fit its existing 2,154-byte limit.

## Plan

1. Remove repeated boilerplate in the standard worker brief. 2. Rerun the unchanged context budget and routing tests. 3. Pin the checked revision for the comparison.

## Files

- harness/task-system/queue.js (+4 -4, 771 lines)

## Checked

- `node --test task-system/tests/test_fast_scenarios.js -> 2 passed in 2.5 s. Standard queue context fell from 2277 to 2034 bytes against the unchanged 2154-byte budget. The record, refusal and foreground suites passed 42 other checks.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.58)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 75 words
- repo structure, begin → now: code files 354; lines 49,854 → 49,908; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 393; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
