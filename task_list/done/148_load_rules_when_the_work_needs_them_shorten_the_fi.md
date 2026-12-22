---
id: "148"
title: Load rules when the work needs them; shorten the finish report
status: done
session: 4f64844b-4acb-4e5b-bc91-85bd4b2e2a84
files:
  - harness/core/**
  - harness/task-system/rules.js
  - harness/task-system/lean.js
  - harness/task-system/task.js
  - harness/task-system/tests/**
  - harness/tools/dispatch.cjs
  - harness/scripts/hooks/lean-session-note.js
  - harness/README.md
  - FINDINGS.md
created: 2026-12-22
---
# Load rules when the work needs them; shorten the finish report

## Goal

Sessions load a short core. Rules for records, code, documents and queues arrive with begin, the first code edit or a queue board, with no extra step. finish prints only what needs attention; the record keeps every figure.

## Plan

1. Split core/AGENTS.md into a core and core/rules/*.md without losing a rule. 2. rules.js delivers each part once per session and again after compaction. 3. Filter the printed finish lines. 4. Tests, full suite, live old/new comparison.

## Files

- FINDINGS.md (+18 -0, 1105 lines)
- harness/README.md (+13 -0, 726 lines)
- harness/core/AGENTS.md (+11 -38, 55 lines)
- harness/core/rules/code.md (+13 -0, 13 lines)
- harness/core/rules/documents.md (+4 -0, 4 lines)
- harness/core/rules/records.md (+17 -0, 17 lines)
- harness/scripts/hooks/lean-session-note.js (+7 -1, 39 lines)
- harness/task-system/lean.js (+30 -1, 495 lines)
- harness/task-system/rules.js (+49 -0, 49 lines)
- harness/task-system/task.js (+1 -1, 942 lines)
- harness/task-system/tests/test_fast_scenarios.js (+3 -1, 69 lines)
- harness/task-system/tests/test_followup_queue_reports.js (+4 -2, 92 lines)
- harness/task-system/tests/test_install_profile.js (+1 -1, 200 lines)
- harness/task-system/tests/test_lean_flow.js (+4 -3, 604 lines)
- harness/task-system/tests/test_live_queue_regressions.js (+2 -1, 116 lines)
- harness/task-system/tests/test_rules.js (+117 -0, 117 lines)
- harness/tools/dispatch.cjs (+11 -0, 331 lines)

## Checked

- `node --test in 4 shards -> 564 tests, 562 pass, 0 fail, 2 skip; validate.cjs -> 21 checks pass; 26 live Sonnet 5.6 sessions on 3 small jobs, old and new rules -> all correct; not covered: hard or long jobs, Codex sessions, a real compaction`
- cost: 15 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::the working rules name one way to widen a task, and only commands task.js has, harness/task-system/tests/test_rules.js::begin gives the rules for the kind of file listed, once per session, harness/task-system/tests/test_rules.js::a code edit without a record brings the code rules once, for each agent, harness/task-system/tests/test_rules.js::begin leaves nothing for the first code edit to repeat, harness/task-system/tests/test_rules.js::compaction brings back the rules of the open task; without one the next step gives them, harness/task-system/tests/test_rules.js::adopt gives the rules to the session that takes the task over, harness/task-system/tests/test_rules.js::rules prints a named part and refuses an unknown one, harness/task-system/tests/test_rules.js::finish prints what needs attention and keeps every figure in the record
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.6)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1394 words: bold-labels "4 items"
- over 800 lines, not grown: harness/task-system/task.js (942, was 942)
- repo structure, begin → now: code files 556 → 558; lines 71,019 → 71,237; median length 94; 90th percentile length 244; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,853; internal imports 949 → 955; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (68 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The write hook does not see code files written from inside a script (older gap).
