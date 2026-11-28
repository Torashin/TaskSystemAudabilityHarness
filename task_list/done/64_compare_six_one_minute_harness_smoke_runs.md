---
id: "64"
title: Compare six one-minute harness smoke runs
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - tools/smoke-harness-profiles.cjs
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
  - follow-up/study-007/results/fast-smoke.json
created: 2026-11-27
---
# Compare six one-minute harness smoke runs

## Goal

Measure coding and queue quality, wall time and provider token use for stock, deployed and updated profiles.

## Plan

1. Reuse the pinned Windows study runner with two synthetic fixtures. 2. Give each profile one minute per fixture. 3. Commit the comparison and check readiness to publish.

## Files

- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+22 -0, 61 lines)
- follow-up/study-007/results/fast-smoke.json (+319 -0, 319 lines)
- tools/smoke-harness-profiles.cjs (+151 -0, 151 lines)

## Checked

- `node tools/smoke-harness-profiles.cjs ffc4259 ea503cf -> six completed with valid workflow receipts; offline AppContainer replay -> six unchanged checks passed; node --test test_fast_scenarios.js -> two passed; git diff --check -> clean`
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 215 words
- repo structure, begin → now: code files 337 → 338; lines 47,960 → 48,111; median length 90; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,696; internal imports 356; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The updated queue sample used 39 percent more tokens. The release decision is pending.
