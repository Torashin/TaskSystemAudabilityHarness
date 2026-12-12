---
id: "107"
title: Measure the current coding workflow and replay the public benchmark
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
files:
  - kept-data/2026-12-05-coding-replay.json
  - kept-data/2026-12-05-coding-replay.zip
  - kept-data/MANIFEST.md
created: 2026-12-05
---
# Measure the current coding workflow and replay the public benchmark

## Goal

Measure both frozen task CLIs on the same recorded coding change, replay the available real submissions and preserve the outstanding native comparison.

## Plan

1. Check native prerequisites and frozen inputs. 2. Replay one identical accepted coding change in both orders and grade clean checkouts. 3. Independently grade both archived DAG submissions and report prior model measurements separately.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-05-coding-replay.json (+240 -0, 240 lines)
- kept-data/2026-12-05-coding-replay.zip (+0 -0, 0 lines)
- kept-data/MANIFEST.md (+2 -0, 16 lines)

## Checked

- `node --test test/createCache.test.js and independent grade.cjs -> 22 public and 29 contract passes on every fresh clone across four runs. Official SlopCodeBench grader -> 31/33 on each archived submission with 66/66 named outcomes reproduced. Verified 21 archived files and six original model receipts.`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 205 words
- repo structure, last commit → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Final-live-pair is waiting for native hook review on the two disposable profiles. Current model-written code, live queue controls and all-role tokens per accepted job still need matched trials.
