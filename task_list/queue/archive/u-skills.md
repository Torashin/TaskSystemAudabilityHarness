---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-skills
title: One skill-listing rule: hide the same skills from Codex as from Claude Code
status: skipped
rank: 3
waits_on: 
adopt_if: node --test harness/task-system/tests/ passes and in a scratch home both assistants list experiment-queue as their only harness skill
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One skill-listing rule: hide the same skills from Codex as from Claude Code

## Goal

core/skills.json decides the listed harness skills for both assistants (PLAN.md Step 1).

## Plan

1. Add a test that a fresh install's Codex skills.config disables every harness skill not in core/skills.json listed; see it fail. 2. Move the exclusion code from tools/codex-lean-skills.cjs into tools/install.cjs for the Codex home. 3. node --test harness/task-system/tests/. 4. Install into a scratch home and list skills through the Codex app server. 5. Commit.
