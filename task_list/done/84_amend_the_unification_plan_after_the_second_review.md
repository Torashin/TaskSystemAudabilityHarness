---
id: "84"
title: Amend the unification plan after the second review
status: done
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
files:
  - PLAN.md
  - kept-data/MANIFEST.md
created: 2026-12-07
---
# Amend the unification plan after the second review

## Goal

Fold the reviewer's amendments into PLAN.md and the queue items, verified where they make a factual claim, with the queue still paused

## Plan

1. Verify the review's factual claims. 2. Amend PLAN.md. 3. Replace the 14 queue items with amended ones through task.js. 4. Correct the probe's manifest command. 5. Commit.

## Files

- PLAN.md (+59 -20, 130 lines)
- kept-data/MANIFEST.md (+2 -2, 35 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 432 of 434 pass, 2 skipped, 0 fail; node tools/validate.cjs -> pass, 21 checks, same instruction hash for both assistants on the split tree; node --test harness/task-system/tests/ -> exit 1 (MODULE_NOT_FOUND); claude-queue.cjs line 110 pass rule omits resultCommitted, saved scheduled deployed rows committed 2 of 3; seven 29 Nov Haiku dag_execution receipts cost 0.337 to 0.543 USD; task.js next -> queue paused, nothing starts`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 767 words
- repo structure, begin → now: code files 371; lines 51,941; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The 15 u2- items wait for the owner's release (queue paused with the owner's words). The four paid items also wait on an owner budget cap; four run blocks are unpriced (Codex handoff and median(), Claude Code research queue and 75-check fixture); the Claude Code public coding block alone is about 7.32 USD at the 29 Nov mean. PLAN.md defaults for the owner to confirm: queue guide built from the short Codex guide keeping every owner control; Superpowers off for every model; ordinary coding judged against deployed on the same model, not an absolute score. Nothing pushed.
