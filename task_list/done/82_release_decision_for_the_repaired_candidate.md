---
id: "82"
title: Release decision for the repaired candidate
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
item: rq-decision
files:
  - FINDINGS.md
  - kept-data/2026-12-07-release-qualification.json
  - kept-data/2026-12-07-release-qualification.zip
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Release decision for the repaired candidate

## Goal

Answer whether the repaired candidate can replace deployed as the shared harness.

Adopt if: Over three queue runs each on the same controller, the candidate passes at least as many owner controls in total as deployed, commits and cites at least as large a share of its reproduced results, and leaves no item marked done with its task still open. The Claude Code worker commits its result and releases the dependent item without prescribed commands. The queue-only profile's mean score on the 33-check task is at least deployed's.

## Plan

1. Read the three results. 2. Apply the release rule. 3. Write the decision and what is left into FINDINGS.md.

## Files

- FINDINGS.md (+63 -0, 1014 lines)
- kept-data/2026-12-07-release-qualification.json (+2551 -0, 2551 lines)
- kept-data/2026-12-07-release-qualification.zip (+0 -0, 0 lines)
- kept-data/MANIFEST.md (+4 -0, 29 lines)

## Checked

- `node summary.cjs kept-data/2026-12-07-release-qualification.json all -> rule: controls 15 vs 14 met, committed-and-cited 10/10 vs 10/12 met, stuck tasks 0 met, Claude handoff 3/3 met, Claude coding 3/3 vs 3/3 met, Codex ordinary 75/75 and 13/13 x3 met, public coding 10.0 vs 13.7 not met, follow-up 11.6 vs 15.1 over 8 runs not met; allMet false`
- verdict: not-adopted (adopt if: Over three queue runs each on the same controller, the candidate passes at least as many owner controls in total as deployed, commits and cites at least as large a share of its reproduced results, and leaves no item marked done with its task still open. The Claude Code worker commits its result and releases the dependent item without prescribed commands. The queue-only profile's mean score on the 33-check task is at least deployed's.); result kept-data/2026-12-07-release-qualification.json sha256 3f5636bece01; row in task_list/results.jsonl. Commit kept-data/2026-12-07-release-qualification.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 970 words: bold-labels "4 items"
- repo structure, begin → now: code files 370; lines 51,887; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Cause of the queue-only profile's low-scoring public coding mode, unknown; a fix needs its own pre-registered public coding runs. A shared-harness switch that keeps Codex on full instructions was not tested as its own setup. The candidate's rank lock refuses a relayed --steer reorder when the rank does not change. Nothing pushed; the branch fix/candidate-fyld-handoffs holds the commits.
