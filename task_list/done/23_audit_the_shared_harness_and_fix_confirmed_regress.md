---
id: "23"
title: Audit the shared harness and fix confirmed regressions
status: done
session: 01a20ead-5e9f-75a2-8871-8415d4ea1718
files:
  - harness/scripts/hooks/task-gate.js
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/tools/install.cjs
  - harness/tools/uninstall.cjs
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_uninstall.js
  - harness/task-system/tests/test_lean_owner.js
created: 2026-11-24
---
# Audit the shared harness and fix confirmed regressions

## Goal

Fix small, verifiable failures in the installed harness and report issues that need design decisions.

## Plan

1. Review the installed policy, task records, checks, and install lifecycle. 2. Reproduce and fix clear defects. 3. Run the harness checks and render the installation.

## Files

- harness/checks/run.cjs (+1 -3, 102 lines)
- harness/scripts/hooks/task-gate.js (+16 -8, 201 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/SKILL.md (+649 -0, 649 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-black.png (+0 -0, 0 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-white.png (+0 -0, 0 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-yellow-black.png (+0 -0, 0 lines)
- harness/task-system/lean.js (+16 -7, 254 lines)
- harness/task-system/tests/test_lean_flow.js (+40 -0, 307 lines)
- harness/task-system/tests/test_lean_hooks.js (+32 -0, 131 lines)
- harness/task-system/tests/test_lean_owner.js (+2 -1, 205 lines)
- harness/task-system/tests/test_uninstall.js (+36 -0, 101 lines)
- harness/tools/install.cjs (+3 -3, 125 lines)
- harness/tools/uninstall.cjs (+7 -1, 46 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 244 passed on Windows plus 2 version checks passed in a bundle clone. Deploy self-tests, scratch install validation and render passed.`
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.14 (was 0.15)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 10 in 3876 words: same-opening "do", bold-labels "4 items", bold-labels "5 items", bold-labels "4 items", bold-labels "6 items"
- repo structure, last commit → now: code files 272; lines 40,900 → 41,030; median length 94; 90th percentile length 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 252 → 254; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Decide how to handle board selection, task baselines, duplicate checks, and backup selection after a failed install.
