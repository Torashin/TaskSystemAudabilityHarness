---
id: "95"
title: Startup size per assistant, and pin the tree for the paid runs
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-pin
files:
  - follow-up/unification/measure-startup.cjs
  - kept-data/2026-12-07-unified-qualification-pin.json
  - kept-data/MANIFEST.md
  - .gitattributes
created: 2026-12-07
---
# Startup size per assistant, and pin the tree for the paid runs

## Goal

After every offline change, record startup size per assistant and pin the commit and file hashes every paid run must match (PLAN.md Step 2).

## Plan

1. Check the work tree is clean; record the commit and the harness tree hash. 2. Install the unified candidate, the queue-only tree f7cc183 and deployed into scratch homes for each assistant. 3. Count instruction bytes, enabled non-system skills (Codex app server skills/list; Claude Code settings and skillOverrides) and registered hooks. 4. Record the SHA-256 of PLAN.md and of every driver, grader and the probe. 5. Save one kept-data JSON with a manifest line. 6. Commit.

## Files

- .gitattributes (+1 -0, 12 lines)
- follow-up/unification/measure-startup.cjs (+135 -0, 135 lines)
- kept-data/2026-12-07-unified-qualification-pin.json (+837 -0, 837 lines)
- kept-data/MANIFEST.md (+3 -0, 51 lines)

## Checked

- `node follow-up/unification/measure-startup.cjs -> six fresh installs and 168 input hashes from a clean checkout; node follow-up/unification/measure-startup.cjs --codex-sources C:/tmp/h6/unified-pin-UoNWMy -> deployed 271 staged plus 271 other registrations, candidate and earlier 1 staged plus 0 others; documented node --test suite -> 438 passed, 2 skipped, 0 failed; node tools/validate.cjs -> 21 passed`
- verdict: measured; result kept-data/2026-12-07-unified-qualification-pin.json sha256 1e6c731ee83c; row in task_list/results.jsonl. Commit kept-data/2026-12-07-unified-qualification-pin.json with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 222 words
- repo structure, last commit → now: code files 400 → 401; lines 53,979 → 54,114; median length 89 → 90; 90th percentile length 271; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,758; internal imports 486 → 489; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 27 files)

## Left over

Paid comparisons need the owner budget.
