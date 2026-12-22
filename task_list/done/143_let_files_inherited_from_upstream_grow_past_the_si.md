---
id: "143"
title: Let files inherited from upstream grow past the size limit
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/checks/upstream.cjs
  - harness/checks/run.cjs
  - harness/scripts/hooks/file-size-gate.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/scripts/hooks/tests/*.js
  - harness/README.md
  - harness/checks/gitread.cjs
  - harness/task-system/tests/test_size_gate_scope.js
created: 2026-12-21
---
# Let files inherited from upstream grow past the size limit

## Goal

A code file already over the limit in the upstream branch may grow; records show growth against upstream

## Plan

1. upstream.cjs finds the upstream ref and a file's size there. 2. Gate and finish use it. 3. Record line and refusal hint. 4. Tests.

## Files

- harness/README.md (+12 -0, 683 lines)
- harness/checks/gitread.cjs (+1 -1, 216 lines)
- harness/checks/run.cjs (+7 -3, 123 lines)
- harness/checks/upstream.cjs (+50 -0, 50 lines)
- harness/scripts/hooks/file-size-gate.js (+5 -0, 112 lines)
- harness/task-system/lean.js (+4 -1, 440 lines)
- harness/task-system/tests/test_lean_flow.js (+12 -0, 590 lines)
- harness/task-system/tests/test_size_gate_scope.js (+21 -0, 88 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js in a clean worktree -> 534 tests, 531 pass, 2 skipped, 1 fail (smoke queue context budget, also fails on HEAD); validate.cjs -> pass, 21 checks`
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::finish lets a file inherited from upstream grow and records its size there, harness/task-system/tests/test_size_gate_scope.js::a file already over the limit on the upstream branch may grow, harness/task-system/tests/test_size_gate_scope.js::harness.upstream names the upstream branch; a file under the limit there may not grow past it
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.35)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 247 words
- repo structure, begin → now: code files 560 → 561; lines 74,684 → 74,779; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 933 → 936; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Not committed. The other project's task 00 needs: git config harness.upstream <remote>/<branch>, then finish again.
