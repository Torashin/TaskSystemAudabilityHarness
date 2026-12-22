---
id: "149"
title: See code files that a script writes
status: done
session: 4f64844b-4acb-4e5b-bc91-85bd4b2e2a84
files:
  - harness/task-system/script-writes.js
  - harness/task-system/lean.js
  - harness/checks/baseline.cjs
  - harness/tools/dispatch.cjs
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/task-system/tests/test_script_writes.js
  - harness/README.md
  - FINDINGS.md
created: 2026-12-22
---
# See code files that a script writes

## Goal

Code files changed from inside a script count like any other edit: the session is told to open a record, and a record opened afterwards still covers them.

## Plan

1. Snapshot code files before a script command; compare at the next hook event. 2. Note at the next step, one reminder at Stop. 3. begin takes the earlier text as its baseline. 4. Tests, replay of past commands for false alarms, live runs.

## Files

- FINDINGS.md (+3 -1, 1107 lines)
- harness/README.md (+15 -2, 739 lines)
- harness/checks/baseline.cjs (+9 -1, 67 lines)
- harness/scripts/hooks/lean-stop-gate.js (+4 -0, 45 lines)
- harness/task-system/lean.js (+12 -1, 506 lines)
- harness/task-system/script-writes.js (+136 -0, 136 lines)
- harness/task-system/tests/test_script_writes.js (+148 -0, 148 lines)
- harness/tools/dispatch.cjs (+19 -2, 348 lines)

## Checked

- `node --test in 4 shards -> 574 tests, 572 pass, 0 fail, 2 skip; 9 live runs with all edits in one script -> record in 6 of 6 new, 0 of 3 old, all correct; 4 live small jobs -> no false note; not covered: background jobs, scripts that commit, live Codex sessions`
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_script_writes.js::a script over two code files: a note at the next step, and the late record counts its edits, harness/task-system/tests/test_script_writes.js::Stop reminds once when the script was the last step, for both assistants, harness/task-system/tests/test_script_writes.js::one code file stays free, and a later script file makes two, harness/task-system/tests/test_script_writes.js::files a task lists are quiet; another file is offered to that task, harness/task-system/tests/test_script_writes.js::changes that were there before, undone edits and other sessions\, harness/task-system/tests/test_script_writes.js::the earlier text survives a commit and a file already changed before the script, harness/task-system/tests/test_script_writes.js::a script in another repository is seen there, through a variable too, harness/task-system/tests/test_script_writes.js::turning the task gate off turns this off, and 2 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.61)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 505 words
- repo structure, begin → now: code files 558 → 560; lines 71,237 → 71,561; median length 94; 90th percentile length 244 → 242; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,853 → 3,867; internal imports 955 → 963; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (69 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none
