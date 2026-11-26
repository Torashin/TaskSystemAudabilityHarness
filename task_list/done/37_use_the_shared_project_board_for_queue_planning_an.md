---
id: "37"
title: Use the shared project board for queue planning and status
status: done
session: 01a21999-e9cb-73d3-a5ec-394dfb42b9de
files:
  - harness/core/AGENTS.md
created: 2026-11-26
---
# Use the shared project board for queue planning and status

## Goal

Save the plan before release and answer queue status from the project board in one read when it exists.

## Plan

1. Trace the status reads in trial 10. 2. Revise the shared queue instructions. 3. Render both instruction files and run the harness tests.

## Files

- harness/core/AGENTS.md (+3 -1, 59 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 302 passed, 0 failed`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 172 words
- repo structure, begin → now: code files 301; lines 44,558; median length 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 303; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Measure the change in the isolated queue retest.
