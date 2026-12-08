---
id: "101"
title: Pin the repaired candidate and the 53 trial schedule
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: r3-pin
files:
  - .gitattributes
  - PLAN.md
  - harness/task-system/task.js
  - harness/tools/render.cjs
  - harness/task-system/tests/test_install_profile.js
  - follow-up/unification/*.cjs
  - follow-up/unification/drivers/*.cjs
  - follow-up/unification/tests/*.cjs
  - kept-data/2026-12-08-repaired-qualification-pin.json
  - kept-data/MANIFEST.md
  - kept-data/2026-12-08-repaired-qualification-pin-v2.json
created: 2026-12-08
---
# Pin the repaired candidate and the 53 trial schedule

## Goal

Pin the repaired candidate and the 53 trial schedule

## Plan

Freeze both startup repairs and the models, inputs and graders. Verify six installations before the first new trial.

## Files

- none changed

## Checked

- `node follow-up/unification/measure-startup.cjs --check -> verified ae0a674 and 181 inputs. Two original deployed controls matched. The full harness suite and 21 validator checks passed.`
- verdict: measured; result kept-data/2026-12-08-repaired-qualification-pin-v2.json sha256 972bd843e8b9; row in task_list/results.jsonl. Commit kept-data/2026-12-08-repaired-qualification-pin-v2.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 102 words
- repo structure, last commit → now: code files 417; lines 56,368; median length 92; 90th percentile length 271; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,824; internal imports 553; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

None.
