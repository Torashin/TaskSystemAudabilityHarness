---
id: "91"
title: Hide a second installed harness from a scratch Codex home
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
files:
  - harness/tools/install-skill-config.cjs
  - harness/task-system/tests/test_install_skill_visibility.js
  - harness/tools/install.cjs
  - harness/core/skills.json
  - harness/skills/claude-api/SKILL.md
  - harness/skills/deep-research/SKILL.md
  - harness/commands/code-review.md
  - harness/commands/verify.md
  - harness/tools/validate.cjs
  - harness/task-system/tests/test_uninstall.js
  - harness/task-system/tests/test_install_version.js
created: 2026-12-07
---
# Hide a second installed harness from a scratch Codex home

## Goal

Only the selected queue skill is enabled when Codex also discovers a second harness on the account.

## Plan

1. Reproduce duplicate account skills with a second scratch harness. 2. Fix directory detection and check both models' installed listings.

## Files

- harness/commands/code-review.md (+1 -0, 290 lines)
- harness/commands/verify.md (+1 -0, 24 lines)
- harness/core/skills.json (+1 -1, 6 lines)
- harness/skills/claude-api/SKILL.md (+1 -0, 338 lines)
- harness/skills/deep-research/SKILL.md (+1 -0, 156 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+39 -3, 84 lines)
- harness/task-system/tests/test_install_version.js (+1 -2, 129 lines)
- harness/task-system/tests/test_uninstall.js (+1 -1, 132 lines)
- harness/tools/install-skill-config.cjs (+4 -23, 106 lines)
- harness/tools/install.cjs (+23 -34, 160 lines)
- harness/tools/validate.cjs (+5 -3, 197 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 437 passed, 2 skipped on 1712885 plus the 11 staged files with ECC_TASK_FLOW unset. node tools/validate.cjs -> 21 passed. Local Codex inventory and Claude request capture -> experiment-queue alone, USD 0.` (no check named; accepted after one refusal)
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_skill_visibility.js::a dedicated home hides a second harness discovered in the operating-system account
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 135 words
- repo structure, last commit → now: code files 378; lines 52,239 → 52,196; median length 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745 → 3,746; internal imports 449 → 445; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None for the staged fix. The installer option is separate work in task 92.
