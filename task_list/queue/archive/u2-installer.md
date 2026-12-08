---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 92
id: u2-installer
title: One installer for both assistants
status: done
rank: 4
waits_on: u2-instructions:adopted,u2-queue-guide:adopted,u2-skills:adopted
adopt_if: the suite and validator pass, one command installs both assistants into a fresh home, nothing requires the deleted files, and the README gives one install path
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One installer for both assistants

## Goal

tools/install.cjs sets up both assistants in the home it is given; Superpowers is one option for both or neither, default off; nothing loads the Codex lean installer (PLAN.md Step 1).

## Plan

1. Give tools/install.cjs the dedicated-home and Superpowers options install-codex-lean.cjs has, applied to both assistants; Superpowers default off. 2. tools/dispatch.cjs loads install-codex-lean.cjs for loadedRevision at Codex SessionStart and UserPromptSubmit (line 217): move that function into the shared code or drop it. 3. Move the useful tests from test_install_codex_lean.js to test_install_profile.js. 4. Delete tools/install-codex-lean.cjs and tools/codex-lean-skills.cjs; grep the harness for any remaining require of them; give harness/README.md one install path. 5. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 6. Commit.
