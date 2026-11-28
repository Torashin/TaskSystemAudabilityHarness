---
id: "67"
title: Show the new queue session document
status: done
session: 01a21f16-3126-7950-ab7a-236e6e49088c
files:
  - README.md
  - docs/examples/SESSION.md
created: 2026-11-27
---
# Show the new queue session document

## Goal

Let a reader inspect a generated session page for the CSV queue before the dev merge.

## Plan

1. Run the documented queue in a temporary repository. 2. Save its session page and link the example from the guide. 3. Compare the snapshot with the generator and check the links.

## Files

- README.md (+15 -2, 517 lines)
- docs/examples/SESSION.md (+54 -0, 54 lines)

## Checked

- `node --test --test-reporter=spec harness/task-system/tests/test_session_page_changes.js harness/task-system/tests/test_fresh_queue_session.js harness/task-system/tests/test_sequential_queue_sessions.js harness/task-system/tests/test_followup_queue_reports.js -> 15 passed. Replaying the 11 README commands reproduced the saved page across all 14 headings, allowing for its timestamp and trailing newline. All 60 README links resolved.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 321 words
- repo structure, begin → now: code files 341; lines 48,422; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,703; internal imports 359; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
