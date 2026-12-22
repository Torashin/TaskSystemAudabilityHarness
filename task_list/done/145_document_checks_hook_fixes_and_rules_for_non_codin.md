---
id: "145"
title: Document checks, hook fixes and rules for non-coding work
status: done
session: 4f64844b-4acb-4e5b-bc91-85bd4b2e2a84
files:
  - harness/tools/dispatch.cjs
  - harness/tools/shell-writes.cjs
  - harness/task-system/lean.js
  - harness/task-system/doc-tracking.js
  - harness/checks/run.cjs
  - harness/core/AGENTS.md
  - harness/README.md
  - FINDINGS.md
  - harness/task-system/tests/test_shell_writes.js
  - harness/task-system/tests/test_doc_tracking.js
  - harness/task-system/tests/office-fixture.js
  - harness/task-system/tests/test_office.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/core/skill-groups.json
  - harness/task-system/renumber.js
  - harness/task-system/verified-check.js
created: 2026-12-22
---
# Document checks, hook fixes and rules for non-coding work

## Goal

Hooks never block saving a document, finish checks Office files and files outside Git, begin shows settled decisions, and the rules fit document work, with code-only output unchanged

## Plan

1. Reproduce and fix the directory, large-file and cd hook faults. 2. Track listed documents from begin to finish and report on them. 3. Edit the rules. 4. Compare code-only finish output with main, run the full suite, try it on real documents.

## Files

- FINDINGS.md (+12 -0, 1087 lines)
- harness/README.md (+25 -0, 713 lines)
- harness/core/AGENTS.md (+15 -3, 82 lines)
- harness/core/skill-groups.json (+6 -0, 351 lines)
- harness/task-system/doc-tracking.js (+182 -0, 182 lines)
- harness/task-system/lean.js (+35 -10, 466 lines)
- harness/task-system/renumber.js (+1 -0, 32 lines)
- harness/task-system/tests/office-fixture.js (+35 -0, 35 lines)
- harness/task-system/tests/test_doc_tracking.js (+162 -0, 162 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 603 lines)
- harness/task-system/tests/test_office.js (+95 -0, 95 lines)
- harness/task-system/tests/test_shell_writes.js (+58 -1, 108 lines)
- harness/task-system/verified-check.js (+5 -4, 163 lines)
- harness/tools/dispatch.cjs (+7 -2, 320 lines)
- harness/tools/shell-writes.cjs (+51 -8, 108 lines)

## Checked

- `node --test in 3 shards -> 562 tests, 560 pass, 0 fail, 2 skip; six code-only begin/finish runs compared with main -> identical records; 1,528 past shell commands through old and new parser -> 0 crashes, 0 code writes lost; independent review -> 9 defects, all fixed; not covered: effect on work quality, Codex sessions, a real install`
- cost: 17 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_doc_tracking.js::a Word report outside the project is listed and compared (${git ? 'Git' : 'no Git'}), harness/task-system/tests/test_doc_tracking.js::damage is named once before closing, then accepted, harness/task-system/tests/test_doc_tracking.js::a document open in Office is reported, and one saved unchanged is not listed, harness/task-system/tests/test_doc_tracking.js::a workbook in the repository is compared by cell, not listed as 0 lines, harness/task-system/tests/test_doc_tracking.js::begin shows the settled decisions in the project README, and nothing without them, harness/task-system/tests/test_doc_tracking.js::documents that cannot be read never leave a task open, harness/task-system/tests/test_doc_tracking.js::copies kept outside Git are ignored, and still used and removed if the folder becomes a repository, harness/task-system/tests/test_doc_tracking.js::copies follow a renumbered record, and copies from a deleted board are not reused, and 15 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.59 (was 0.57)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1042 words: bold-labels "5 items"
- repo structure, begin → now: code files 549 → 556; lines 70,180 → 71,019; median length 93 → 94; 90th percentile length 249 → 244; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,853; internal imports 936 → 949; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (67 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Not committed or installed. No benchmark run.
