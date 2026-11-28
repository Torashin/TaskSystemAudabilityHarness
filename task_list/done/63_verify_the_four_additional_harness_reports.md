---
id: "63"
title: Verify the four additional harness reports
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - harness/checks/duplicates.cjs
  - harness/checks/run.cjs
  - harness/task-system/queue-check.js
  - harness/task-system/queue.js
  - harness/task-system/queue-claim.js
  - harness/task-system/lean.js
  - harness/task-system/session-page.js
  - harness/task-system/board-context.js
  - harness/scripts/hooks/queue-ask-gate.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/task-system/tests/test_followup_queue_reports.js
  - harness/skills/experiment-queue/SKILL.md
  - FINDINGS.md
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
  - harness/task-system/tests/test_lean_owner.js
created: 2026-11-27
---
# Verify the four additional harness reports

## Goal

Prove the limitations in issues 8 through 11 and keep narrow regression checks for the fixes.

## Plan

1. Reproduce the remaining cases. 2. Improve duplicate receipts, preserve editable notes and support interactive lanes. 3. Rerun the cases, smoke tests and full suite before merging.

## Files

- FINDINGS.md (+6 -0, 871 lines)
- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+27 -1, 39 lines)
- harness/checks/duplicates.cjs (+21 -2, 79 lines)
- harness/checks/run.cjs (+6 -2, 115 lines)
- harness/scripts/hooks/lean-stop-gate.js (+6 -4, 39 lines)
- harness/scripts/hooks/queue-ask-gate.js (+4 -4, 20 lines)
- harness/skills/experiment-queue/SKILL.md (+3 -3, 65 lines)
- harness/task-system/lean.js (+2 -2, 357 lines)
- harness/task-system/queue-check.js (+7 -3, 68 lines)
- harness/task-system/queue-claim.js (+9 -3, 111 lines)
- harness/task-system/queue.js (+15 -8, 698 lines)
- harness/task-system/session-page.js (+13 -10, 153 lines)
- harness/task-system/tests/test_followup_queue_reports.js (+90 -0, 90 lines)
- harness/task-system/tests/test_lean_owner.js (+1 -1, 205 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js ../tools/harness-bug-watcher.test.cjs ../tools/deploy-harness-selftest.cjs -> 352 passed and 2 history cases skipped; node tools/validate.cjs -> 21 passed; git diff --check -> clean`
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_followup_queue_reports.js::duplicate refusal names matching ranges in both files, harness/task-system/tests/test_followup_queue_reports.js::a docstring delimiter and five Python imports pass the duplication gate, harness/task-system/tests/test_followup_queue_reports.js::owner-written notes inside the SESSION.md plan survive a goal edit and page refresh, harness/task-system/tests/test_followup_queue_reports.js::correcting a note retains its place and an explicit archive keeps a receipt off the live page, harness/task-system/tests/test_followup_queue_reports.js::the canonical plan ignores edits to a legacy GOAL file and records who issued goal commands, harness/task-system/tests/test_followup_queue_reports.js::an interactive lane can ask while an unattended lane keeps its question gate
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 408 words
- repo structure, begin → now: code files 336 → 337; lines 47,825 → 47,960; median length 90; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689 → 3,696; internal imports 353 → 356; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Complete the stock, deployed and updated smoke comparison and publish when the live lane is between items.
