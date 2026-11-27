---
id: "52"
title: Freeze the everyday, stock and pure ECC profiles
status: done
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
item: profile
files:
  - harness/tools/install.cjs
  - harness/tools/agents.cjs
  - harness/core/skills.json
  - harness/task-system/tests/test_install_profile.js
  - harness/README.md
  - follow-up/study-007/**
  - harness/tools/uninstall.cjs
  - harness/task-system/tests/test_install_version.js
  - harness/task-system/tests/test_uninstall.js
  - harness/task-system/tests/test_review_regressions.js
created: 2026-11-27
---
# Freeze the everyday, stock and pure ECC profiles

## Goal

Reproduce the small startup request and pin three clean comparison profiles.

## Plan

Start the isolated candidate from 3677d38. Verify stock, protected skill names, the 66 local checks and pure ECC v2.2.3 at c05b2d6. Save startup, hook and byte receipts in follow-up/study-007/results/profiles.json.

## Files

- follow-up/study-007/profiles.cjs (+149 -0, 149 lines)
- follow-up/study-007/results/profiles.json (+231 -0, 231 lines)
- harness/README.md (+12 -0, 594 lines)
- harness/core/skills.json (+6 -0, 6 lines)
- harness/task-system/tests/test_install_profile.js (+59 -0, 59 lines)
- harness/task-system/tests/test_install_version.js (+1 -1, 128 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -0, 187 lines)
- harness/tools/agents.cjs (+23 -0, 23 lines)
- harness/tools/install.cjs (+22 -2, 149 lines)
- harness/tools/uninstall.cjs (+3 -1, 51 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js (in harness/) -> 308 pass, 0 fail, 2 skipped (test_install_version.js needs tags v1 and v2); node follow-up/study-007/profiles.cjs 2022194 -> stock 59,236, deployed 104,304 twice, candidate 66,928, ECC 101,592 first-request bytes, identical tool bytes`
- verdict: measured; result follow-up/study-007/results/profiles.json sha256 d099ebf1fb88; row in task_list/results.jsonl. Commit follow-up/study-007/results/profiles.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens priced as 1,166,639 input tokens (input ×1: 82; cache write ×1.25: 0, ×2: 71,540; cache read ×0.1: 8,186,618; output ×5: 40,963); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.22 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 237 words
- repo structure, begin → now: code files 303 → 306; lines 44,833 → 45,087; median length 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 309; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Drift from Study 6 is -149 to -239 bytes per profile; only folder paths differ and their counts are in profiles.json, so the cause is inferred, not proven. test_install_version.js was not run here: it needs a clone of harness-history.bundle at deploy.
