---
id: "92"
title: One installer for both assistants
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-installer
files:
  - harness/tools/superpowers.cjs
  - harness/tools/dispatch.cjs
  - harness/tools/install-codex-lean.cjs
  - harness/tools/codex-lean-skills.cjs
  - harness/README.md
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/task-system/tests/test_install_profile.js
  - harness/task-system/tests/test_superpowers_install.js
  - harness/core/superpowers.json
  - harness/task-system/tests/superpowers-fixture.cjs
  - harness/tools/install.cjs
  - harness/tools/install-skill-config.cjs
  - harness/tools/validate.cjs
  - harness/task-system/tests/test_review_regressions.js
  - harness/tools/render.cjs
  - harness/task-system/tests/test_install_skill_visibility.js
  - harness/tools/uninstall.cjs
created: 2026-12-07
---
# One installer for both assistants

## Goal

tools/install.cjs sets up both assistants in the home it is given; Superpowers is one option for both or neither, default off; nothing loads the Codex lean installer (PLAN.md Step 1).

Adopt if: the suite and validator pass, one command installs both assistants into a fresh home, nothing requires the deleted files, and the README gives one install path

## Plan

1. Give tools/install.cjs the dedicated-home and Superpowers options install-codex-lean.cjs has, applied to both assistants; Superpowers default off. 2. tools/dispatch.cjs loads install-codex-lean.cjs for loadedRevision at Codex SessionStart and UserPromptSubmit (line 217): move that function into the shared code or drop it. 3. Move the useful tests from test_install_codex_lean.js to test_install_profile.js. 4. Delete tools/install-codex-lean.cjs and tools/codex-lean-skills.cjs; grep the harness for any remaining require of them; give harness/README.md one install path. 5. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 6. Commit.

## Files

- harness/README.md (+12 -23, 642 lines)
- harness/core/superpowers.json (+4 -0, 4 lines)
- harness/task-system/tests/superpowers-fixture.cjs (+23 -0, 23 lines)
- harness/task-system/tests/test_install_codex_lean.js (+0 -99, 0 lines)
- harness/task-system/tests/test_install_profile.js (+73 -6, 136 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+27 -1, 110 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -1, 187 lines)
- harness/task-system/tests/test_superpowers_install.js (+67 -0, 67 lines)
- harness/tools/codex-lean-skills.cjs (+0 -2, 0 lines)
- harness/tools/dispatch.cjs (+2 -2, 296 lines)
- harness/tools/install-codex-lean.cjs (+0 -119, 0 lines)
- harness/tools/install-skill-config.cjs (+13 -23, 115 lines)
- harness/tools/install.cjs (+35 -23, 168 lines)
- harness/tools/render.cjs (+18 -5, 103 lines)
- harness/tools/superpowers.cjs (+68 -0, 68 lines)
- harness/tools/uninstall.cjs (+2 -1, 52 lines)
- harness/tools/validate.cjs (+4 -1, 197 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the suite and validator pass, one command installs both assistants into a fresh home, nothing requires the deleted files, and the README gives one install path); result task_list/checks/92.json sha256 374aef84f4d7; row in task_list/results.jsonl. Commit task_list/checks/92.json with the work: an item that needs this result starts once it is committed
- cost: 13 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_profile.js::dedicated installs and hooks use only the active home for instructions, harness/task-system/tests/test_install_profile.js::a fresh shared install loads identical working rules and the queue guide in both assistants, harness/task-system/tests/test_superpowers_install.js::a colliding plugin skill cannot replace a harness skill, harness/task-system/tests/test_superpowers_install.js::Superpowers is shared, checked before switching, and removable without losing a local skill
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.61)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 465 words
- repo structure, last commit → now: code files 378; lines 52,258 → 52,308; median length 90 → 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745 → 3,746; internal imports 449 → 448; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None.
