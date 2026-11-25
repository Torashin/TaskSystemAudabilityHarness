---
id: "27"
title: Queue sessions never wait on the owner for an answer
status: in_progress
session: 50514c70-40a7-49eb-b412-e40f5a7327cc
files:
  - harness/task-system/queue.js
  - harness/scripts/hooks/queue-ask-gate.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/core/policy.json
  - harness/task-system/tests/test_lean_hooks.js
  - harness/README.md
  - README.md
  - FINDINGS.md
  - task_list/README.md
  - harness/tools/validate.cjs
  - docs/maintenance.md
created: 2026-11-25
---
# Queue sessions never wait on the owner for an answer

## Goal

In queue mode (this session took a queue item on this board) AskUserQuestion is refused and a turn end with an item ready is refused once, each saying to decide, note the question in --left and carry on; sessions that took no item are unchanged

## Plan

1. queue.js: inQueue(board, session) and the shared AWAY text. 2. scripts/hooks/queue-ask-gate.js, PreToolUse on AskUserQuestion, in core/policy.json. 3. lean-stop-gate.js: queue line on the open-task refusal; refuse once when no task is open and an item is ready. 4. Tests: queue session refused, other sessions and no-queue boards unchanged. 5. Full suite, validate, render. 6. Docs: README queue section, harness README, FINDINGS. 7. Deploy dev live; check the live dispatcher with a real hook input.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
