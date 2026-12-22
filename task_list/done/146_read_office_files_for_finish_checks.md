---
id: "146"
title: Read Office files for finish checks
status: done
session: ba6cb99a-97d6-4182-9f37-8c54b2ed47e4
files:
  - harness/checks/office.cjs
  - harness/task-system/tests/test_office.js
created: 2026-12-22
---
# Read Office files for finish checks

## Goal

Dependency-free reader and comparer for docx, xlsx and pptx used by end-of-task checks

## Plan

1. Write office.cjs: zip central directory, XML scan, counts, compare. 2. Write node:test tests with built zips. 3. Try real files read-only.

## Files

- harness/checks/office.cjs (+177 -0, 177 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 603 lines)
- harness/task-system/tests/test_office.js (+123 -0, 123 lines)

## Checked

- `node --test harness/task-system/tests/test_office.js -> 10 pass; read-only run on 3 real docx files -> each read under 0.1 s; tracked counts equal a regex count of the XML`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_office.js::OFFICE matches the listed extensions only, harness/task-system/tests/test_office.js::text reads as if tracked changes were accepted, harness/task-system/tests/test_office.js::text boxes are read once, and footnotes are read, harness/task-system/tests/test_office.js::a deleted paragraph mark joins the two paragraphs, harness/task-system/tests/test_office.js::formatting changes, comments, broken references and lists are counted, harness/task-system/tests/test_office.js::splitBold counts only a bold change in the middle of a word, harness/task-system/tests/test_office.js::moved paragraphs are not changes, and only unseen numbers are new, harness/task-system/tests/test_office.js::xlsx gives one paragraph per non-empty cell without counting the reference, and 2 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.85 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 82 words
- repo structure, begin → now: code files 549 → 554; lines 70,180 → 70,786; median length 93; 90th percentile length 249 → 244; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,853; internal imports 936 → 944; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (65 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
