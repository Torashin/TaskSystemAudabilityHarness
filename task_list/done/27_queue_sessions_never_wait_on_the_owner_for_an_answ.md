---
id: "27"
title: Queue sessions never wait on the owner for an answer
status: done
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

- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/SKILL.md (+649 -0, 649 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-black.png (+0 -0, 0 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-white.png (+0 -0, 0 lines)
- harness/skills/.trash/1795431500005-41744-f7b7f221dad63224668fab44904b46d2-3mF3XK/fyld-deck-builder-2point0/assets/fyld-logo-yellow-black.png (+0 -0, 0 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 266 tests, 264 pass, 0 fail, 2 skipped (new: test_lean_hooks.js 'queue mode'); node tools/validate.cjs -> pass, 21 checks; live dispatcher (tools/dispatch.cjs claude PreToolUse/Stop) on a scratch queue -> AskUserQuestion refused for the session that took E1 (exit 2) and allowed for another session (exit 0); Stop with task open names finish; between items refused once naming E2, then allowed; other session's stop allowed`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 10 in 3947 words: same-opening "do", bold-labels "4 items", bold-labels "5 items", bold-labels "4 items", bold-labels "6 items"
- repo structure, last commit → now: code files 288; lines 42,759; median length 93; 90th percentile length 309; over 400 lines 23; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 275; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. No Claude model run yet: the hooks were fed the inputs Claude Code sends, but no queue session has met the refusal in a real run; the next queue lane is the first. 2. Merge dev into main and push to origin after dev has run in real sessions here. 3. Worktrees audit-fixes, board-ignored and queue-runner and branch harness-portable-measurable are merged into dev and can be removed. 4. stash@{0} in the main checkout holds task 23's uncommitted copies (same work as dca6cd5); drop it once dev is confirmed. 5. Task 19's left-over items 1, 2 and 4 still stand.
