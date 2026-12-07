---
id: "83"
title: Integrate the path-guard review and plan model unification
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
files:
  - FINDINGS.md
  - PLAN.md
  - kept-data/MANIFEST.md
  - kept-data/2026-12-07-path-guard-probe.txt
  - kept-data/2026-12-07-path-guard-regrade.json
  - follow-up/fyld-queue/path-guard/probe.sh
  - follow-up/fyld-queue/path-guard/regrade.py
  - follow-up/fyld-queue/path-guard/example.pipe
  - follow-up/fyld-queue/path-guard/one.pipe
  - follow-up/fyld-queue/path-guard/probe-list.txt
created: 2026-12-07
---
# Integrate the path-guard review and plan model unification

## Goal

Record the corrected path-guard diagnosis and its evidence, and set the branch plan for unifying model treatment and fixing the candidate's measured failings

## Plan

1. Move the probe and regrade scripts into the repo; rerun them to save their outputs in kept-data with manifest lines. 2. Rewrite the FINDINGS 7 December gap and left-open parts with the reviewer's corrections. 3. Add the unification and candidate-fix plan with acceptance rules to PLAN.md. 4. Set the board goal and queue items, held for the owner's go. 5. Commit.

## Files

- FINDINGS.md (+23 -6, 1031 lines)
- PLAN.md (+49 -1, 91 lines)
- follow-up/fyld-queue/path-guard/example.pipe (+34 -0, 34 lines)
- follow-up/fyld-queue/path-guard/one.pipe (+6 -0, 6 lines)
- follow-up/fyld-queue/path-guard/probe-list.txt (+39 -0, 39 lines)
- follow-up/fyld-queue/path-guard/probe.sh (+21 -0, 21 lines)
- follow-up/fyld-queue/path-guard/regrade.py (+54 -0, 54 lines)
- kept-data/2026-12-07-path-guard-probe.txt (+79 -0, 79 lines)
- kept-data/2026-12-07-path-guard-regrade.json (+195 -0, 195 lines)
- kept-data/MANIFEST.md (+6 -0, 35 lines)

## Checked

- `regrade.py (official grader, WSL) -> candidate runs 1, 3, 8: 6 to 11, 8 to 18, 8 to 14; probe.sh -> 7 Dec worked example exits 0 only for candidate runs 2 and 7 (17 of 19 fail), path-guard rejections only in candidate runs 1, 3, 8; task.js next -> queue paused, nothing starts`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 2 in 2268 words: same-opening "the", same-opening "the"
- repo structure, begin → now: code files 370 → 371; lines 51,887 → 51,941; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The 14 plan items u-instructions to u-decision wait for the owner's release (queue paused with the owner's words). Paid items also wait on an owner budget cap for Step 3. PLAN.md records two defaults for the owner to confirm or change: the merged queue guide builds on the short Codex guide, and Superpowers is off for every model. Nothing pushed.
