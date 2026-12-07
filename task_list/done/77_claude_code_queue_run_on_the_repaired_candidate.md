---
id: "77"
title: Claude Code queue run on the repaired candidate
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-claude
files:
  - kept-data/2026-12-07-release-claude.json
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Claude Code queue run on the repaired candidate

## Goal

Show that a Claude Code worker on Haiku 5.5 runs a queue on the repaired harness without being given the commands.

## Plan

1. Install tree 1cd52de into a scratch Claude home. 2. Run the queue fixture with Haiku 5.5, small and serial, on the repaired tree and on deployed. 3. Check claim, committed result, ledger row and release of the dependent item. 4. Save the receipts in kept-data.

## Files

- kept-data/2026-12-07-release-claude.json (+339 -0, 339 lines)
- kept-data/MANIFEST.md (+3 -0, 13 lines)

## Checked

- `node summary.cjs kept-data/2026-12-07-release-claude.json claude -> candidate fb0ce57 passed 3 of 3 and deployed 3 of 3 scheduled runs; every run committed its ledger row and left the dependent item unclaimed but ready; 0 tool denials`
- verdict: measured; result kept-data/2026-12-07-release-claude.json sha256 1c0aebfd3354; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-claude.json with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 202 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
