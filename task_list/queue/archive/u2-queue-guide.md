---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 89
id: u2-queue-guide
title: One queue guide for both assistants, keeping every owner control
status: done
rank: 2
waits_on: 
adopt_if: the suite and validator pass, both installs resolve experiment-queue to skills/experiment-queue/SKILL.md, and the new test finds every owner control
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# One queue guide for both assistants, keeping every owner control

## Goal

Both assistants load skills/experiment-queue/SKILL.md, built from the short Codex guide with every owner control the long guide has; core/codex-queue/ is gone (PLAN.md Step 1).

## Plan

1. Diff core/codex-queue/SKILL.md (405 words) against skills/experiment-queue/SKILL.md (1,644 words). 2. Rewrite skills/experiment-queue/SKILL.md from the short guide. Keep every owner control the long guide has, exercised or not: cancelling a running item (queue skip on a taken item), taking over an ended session (queue lane --replace, adopt), closing an ended session's records, deciding proposals (queue rank, queue skip), leaving the queue (queue leave), interactive and unattended modes, and proposing from a research session (queue add --proposed). 3. Add a test that the guide names each of those commands. 4. Point install-codex-lean.cjs at skills/experiment-queue; delete core/codex-queue/. 5. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 6. Commit.
