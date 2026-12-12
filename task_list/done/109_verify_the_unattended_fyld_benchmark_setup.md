---
id: "109"
title: Verify the unattended Fyld benchmark setup
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
files:
  - kept-data/2026-12-05-fyld-preflight.json
  - kept-data/MANIFEST.md
created: 2026-12-05
---
# Verify the unattended Fyld benchmark setup

## Goal

Obtain native evidence for the four frozen hooks on each disposable benchmark profile before measuring the two harnesses.

## Plan

1. Verify the frozen sources and live inventories. 2. Test a narrowly scoped unattended launch through the platform approval process. 3. Preserve the result and run the eligible trials.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-05-fyld-preflight.json (+177 -0, 177 lines)
- kept-data/MANIFEST.md (+1 -0, 19 lines)

## Checked

- `node private/luna-fyld-109/check.cjs -> both original native preflights passed. Four hooks were trusted for each process, both dispatchers denied the oversized and out-of-scope writes, and no model tokens were used.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 189 words
- repo structure, last commit → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Measure actual hook execution and the six workloads on final-live-pair.
