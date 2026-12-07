---
id: "80"
title: Codex ordinary coding on the release tree
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-ordinary
files:
  - kept-data/2026-12-07-release-ordinary.json
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Codex ordinary coding on the release tree

## Goal

Show that the one-sentence change from 1cd52de to fb0ce57 in the always-loaded Codex file keeps the queue-only profile's ordinary-coding result.

## Plan

1. Run C:/tmp/h6/fyld-ordinary-v2-d345334b/ordinary.cjs: the 6 December fixture on tree fb0ce57, queue-only profile, three runs, GPT-6-luna high, spend carried forward under the 3 dollar cap. 2. Grade with grade-retest.cjs: 75 hidden checks, 13 seeded defects. 3. Compare with the three deployed runs of 6 December. 4. Save kept-data/2026-12-07-release-ordinary.json.

## Files

- kept-data/2026-12-07-release-ordinary.json (+255 -0, 255 lines)
- kept-data/MANIFEST.md (+6 -0, 22 lines)

## Checked

- `node grade-retest.cjs C:/tmp/h6/fyld-ordinary-v2-d345334b -> fb0ce57 runs 1-3: 75/75 checks, 13/13 seeded defects caught, 0 tests failing on the reference, readers reran all 3 job tests in each`
- verdict: measured; result kept-data/2026-12-07-release-ordinary.json sha256 7268f7c87cf9; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-ordinary.json with the work: an item that needs this result starts once it is committed
- cost: 41 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 284 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
