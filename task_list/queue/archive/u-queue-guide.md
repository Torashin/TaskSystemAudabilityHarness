---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-queue-guide
title: One queue guide for both assistants
status: skipped
rank: 2
waits_on: 
adopt_if: node --test harness/task-system/tests/ passes and both installs resolve experiment-queue to skills/experiment-queue/SKILL.md
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One queue guide for both assistants

## Goal

Both assistants load skills/experiment-queue/SKILL.md; core/codex-queue/ is gone (PLAN.md Step 1).

## Plan

1. Diff core/codex-queue/SKILL.md against skills/experiment-queue/SKILL.md (68 lines differ on f7cc183). 2. Build the merged guide on the short Codex guide, keeping any step the long guide has that the queue tests exercise. 3. Point install-codex-lean.cjs at skills/experiment-queue; delete core/codex-queue/. 4. node --test harness/task-system/tests/. 5. Commit.
