---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 90
id: u2-guidance
title: Shared coding rule: preserve allowed inputs and run the worked example
status: done
rank: 6
waits_on: u2-instructions:adopted
adopt_if: the suite and validator pass, and both assistants' installed instruction files carry the sentence
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Shared coding rule: preserve allowed inputs and run the worked example

## Goal

Target the public coding failure (three runs rejected the grader's folder layout) with one rule every model loads (PLAN.md Step 2).

## Plan

1. Add to the Code section of harness/core/AGENTS.md: "Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output." 2. Install both assistants into a scratch home and confirm both installed instruction files carry it. 3. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 4. Commit.
