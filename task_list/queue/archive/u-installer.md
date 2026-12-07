---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-installer
title: One installer for both assistants
status: skipped
rank: 4
waits_on: u-instructions:adopted,u-queue-guide:adopted,u-skills:adopted
adopt_if: node --test harness/task-system/tests/ passes, one command installs both assistants into a fresh home, and the README gives one install path
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One installer for both assistants

## Goal

tools/install.cjs sets up both assistants in the home it is given; Superpowers is one option for both or neither, default off (PLAN.md Step 1).

## Plan

1. Give tools/install.cjs the dedicated-home and Superpowers options install-codex-lean.cjs has, applied to both assistants. 2. Move the useful tests from test_install_codex_lean.js to test_install_profile.js. 3. Delete tools/install-codex-lean.cjs and tools/codex-lean-skills.cjs; update harness/README.md to one install path. 4. node --test harness/task-system/tests/. 5. Commit.
