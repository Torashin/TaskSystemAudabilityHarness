---
id: "117"
title: Publish the research and separate local benchmark files from project history
status: done
session: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
files:
  - .gitignore
  - .gitattributes
  - README.md
  - task_list/.journal.log
created: 2026-12-13
---
# Publish the research and separate local benchmark files from project history

## Goal

Publish relevant reports, records and the existing setup test on candidate while preserving private local files.

## Plan

1. Review pending files, the branch and the remote. 2. Protect private evidence and local state. 3. Validate the staged files, commit, push and compare remote and local revisions.

## Files

- .gitattributes (+4 -0, 20 lines)
- .gitignore (+16 -0, 43 lines)
- README.md (+4 -0, 576 lines)

## Checked

- `node --test follow-up/unification/tests/codex-setup.test.cjs -> current three-tree inventory passed, one historical skip. Python SHA-256 check -> all 387 ignored benchmark inputs match the local manifest. Git index check -> original public manifest, no harness changes, generated reports byte-identical. git diff --cached --check -> clean research changes.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 214 words
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Private receipts, scorecards and journal remain local. The tracked manifest has a local skip-worktree flag and a private backup. Historical report hard breaks are preserved. Compare the remote revision after pushing.
