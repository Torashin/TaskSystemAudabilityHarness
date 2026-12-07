---
id: "79"
title: Claude Code ordinary coding on the release tree and deployed
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-claude-coding
files:
  - kept-data/2026-12-07-release-claude-coding.json
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Claude Code ordinary coding on the release tree and deployed

## Goal

Show that an ordinary Claude Code coding session on the release tree fb0ce57 starts, checks and closes its task at least as well as on deployed.

## Plan

1. Run C:/tmp/h6/fyld-release-v2-5ee16823/claude-coding.cjs: Haiku 5.5 high, a plain request to add median() across src/stats.js and src/format.js with tests and a commit, no harness command named. 2. Three runs each for candidate and deployed, interleaved, one at a time. 3. Grade: 7 hidden checks under Node's permission sandbox, own tests, a done task record with Checked written, no open record, code committed. 4. Save kept-data/2026-12-07-release-claude-coding.json.

## Files

- kept-data/2026-12-07-release-claude-coding.json (+179 -0, 179 lines)
- kept-data/MANIFEST.md (+3 -0, 19 lines)

## Checked

- `node summary.cjs kept-data/2026-12-07-release-claude-coding.json claude-coding -> candidate fb0ce57 3 of 3, deployed 3 of 3: 7/7 hidden checks, own tests pass, one task begun and finished with its test result, code committed, 0 refusals, 0 denials in all six`
- verdict: measured; result kept-data/2026-12-07-release-claude-coding.json sha256 7e86ac2ce9ee; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-claude-coding.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 229 words
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
