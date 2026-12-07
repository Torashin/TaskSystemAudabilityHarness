---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-guidance
title: Shared coding rule: preserve allowed inputs and run the worked example
status: skipped
rank: 5
waits_on: u-instructions:adopted
adopt_if: node --test harness/task-system/tests/ passes and both assistants' rendered instructions carry the sentence
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Shared coding rule: preserve allowed inputs and run the worked example

## Goal

Target the public coding failure (three runs rejected the grader's folder layout) with one rule every model loads (PLAN.md Step 2).

## Plan

1. Add to the Code section of harness/core/AGENTS.md: "Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output." 2. node harness/tools/render.cjs in a scratch install; confirm both assistants' text carries it. 3. node --test harness/task-system/tests/. 4. Commit.
