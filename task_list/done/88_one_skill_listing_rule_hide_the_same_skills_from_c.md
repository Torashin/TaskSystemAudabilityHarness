---
id: "88"
title: One skill-listing rule: hide the same skills from Codex as from Claude Code
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-skills
files:
  - harness/tools/install.cjs
  - harness/tools/codex-lean-skills.cjs
  - harness/core/skills.json
  - harness/task-system/tests/test_install_skill_visibility.js
  - harness/tools/install-skill-config.cjs
  - harness/task-system/tests/test_review_regressions.js
  - harness/tools/validate.cjs
  - harness/task-system/tests/test_install_version.js
  - harness/task-system/tests/test_uninstall.js
created: 2026-12-07
---
# One skill-listing rule: hide the same skills from Codex as from Claude Code

## Goal

core/skills.json decides the listed harness skills for both assistants (PLAN.md Step 1).

Adopt if: the suite and validator pass, and in a scratch home both assistants list experiment-queue as their only harness skill

## Plan

1. Add a test that a fresh install's Codex skills.config disables every harness skill not in core/skills.json listed; see it fail. 2. Move the exclusion code from tools/codex-lean-skills.cjs into tools/install.cjs for the Codex home. 3. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 4. Install into a scratch home and list skills through the Codex app server. 5. Commit.

## Files

- harness/core/skills.json (+1 -1, 6 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+48 -0, 48 lines)
- harness/task-system/tests/test_install_version.js (+2 -1, 130 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -1, 187 lines)
- harness/task-system/tests/test_uninstall.js (+1 -1, 132 lines)
- harness/tools/codex-lean-skills.cjs (+1 -63, 2 lines)
- harness/tools/install-skill-config.cjs (+125 -0, 125 lines)
- harness/tools/install.cjs (+33 -11, 171 lines)
- harness/tools/validate.cjs (+3 -2, 195 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the suite and validator pass, and in a scratch home both assistants list experiment-queue as their only harness skill); result task_list/checks/88.json sha256 55df2e16e4ce; row in task_list/results.jsonl. Commit task_list/checks/88.json with the work: an item that needs this result starts once it is committed
- cost: 13 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_skill_visibility.js::fresh install hides each unlisted harness skill in the native Codex config and keeps custom settings, harness/task-system/tests/test_install_skill_visibility.js::a reinstall retires its old exclusions and preserves explicit owner choices
- new duplicate blocks: 0
- complexity share (functions over 10): 0.28 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 199 words
- repo structure, last commit → now: code files 373 → 378; lines 51,996 → 52,239; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738 → 3,745; internal imports 446 → 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None.
