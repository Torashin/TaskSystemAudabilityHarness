---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-parity
title: Parity tests that fail if the models' harnesses split again
status: skipped
rank: 7
waits_on: u-installer:adopted
adopt_if: the new tests pass here and fail on f7cc183, and node --test harness/task-system/tests/ passes
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Parity tests that fail if the models' harnesses split again

## Goal

Tests catch any future per-model instruction file, queue guide or skill list (PLAN.md Step 1).

## Plan

1. Add to harness/task-system/tests/test_harness_invariants.js: identical rendered instructions for both assistants; identical listed harness skills; no installer reads an instruction file other than core/AGENTS.md. 2. Run them on this tree (pass) and on a scratch checkout of f7cc183 (fail). 3. node --test harness/task-system/tests/. 4. Commit.
