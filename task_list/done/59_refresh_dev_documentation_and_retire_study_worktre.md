---
id: "59"
title: Refresh dev documentation and retire study worktrees
status: done
session: 01a21ddd-34bd-7903-bddb-517ec05253cb
files:
  - README.md
  - PLAN.md
  - FINDINGS.md
  - docs/maintenance.md
  - docs/worktrees.md
  - docs/study-6-preference-review.md
  - docs/current-harness-comparison.md
  - follow-up/study-007/README.md
created: 2026-11-27
---
# Refresh dev documentation and retire study worktrees

## Goal

Document the deployed weekend harness on dev and preserve the completed studies while retiring their branches.

## Plan

1. Archive study refs and verify private evidence copies. 2. Update the guides, results and recovery notes on dev. 3. Check the docs, commit them and retire both study worktrees.

## Files

- FINDINGS.md (+4 -0, 840 lines)
- PLAN.md (+8 -6, 43 lines)
- README.md (+23 -40, 268 lines)
- docs/current-harness-comparison.md (+51 -0, 51 lines)
- docs/maintenance.md (+18 -11, 106 lines)
- docs/study-6-preference-review.md (+7 -7, 50 lines)
- docs/worktrees.md (+13 -9, 53 lines)
- follow-up/study-007/README.md (+14 -10, 75 lines)

## Checked

- `git diff --check -> clean. Local Markdown link and heading check -> eight guides passed. git cat-file -e -> the Study 6 report and original draft resolve from their archive refs. SHA-256 checks confirmed the worktree and weekend evidence copies.`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 2749 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 330; lines 47,257; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Review the weekend session on dev before merging into main.
