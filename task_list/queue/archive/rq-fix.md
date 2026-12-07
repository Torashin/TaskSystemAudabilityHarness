---
verdict: adopted
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 74
id: rq-fix
title: Tell the queue-only Codex worker to pause and wait for the owner's go
status: done
rank: 1.5
waits_on: 
adopt_if: The new assertion fails before the edit and passes after it, the full suite passes, and the skill's description line is unchanged.
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Tell the queue-only Codex worker to pause and wait for the owner's go

## Goal

A queue-only Codex worker asked to show the order and wait saves the plan, pauses and claims nothing before the owner's go.

## Plan

1. Add an assertion to test_install_codex_lean.js that the installed queue guide carries the pause-and-wait rule; see it fail. 2. Add the rule to harness/core/codex-queue/SKILL.md, keeping its description line unchanged so coding startup context is identical. 3. Run the task-system suite and validate.cjs. 4. Commit.
