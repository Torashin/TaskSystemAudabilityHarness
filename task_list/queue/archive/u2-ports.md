---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 94
id: u2-ports
title: Port every paid check to both assistants and dry-check the ports
status: done
rank: 9
waits_on: u2-installer:adopted
adopt_if: every port's dry check passes and the research-queue replay passes
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Port every paid check to both assistants and dry-check the ports

## Goal

Every Step 3 check has a driver on Claude Code and on Codex with the same inputs, limits and grader, checked with no model call (PLAN.md Step 2).

## Plan

1. Copy the original drivers and graders (dag.cjs, grade-dag.py, research-frozen.cjs, grade.cjs, claude-queue.cjs, ordinary.cjs, grade-retest.cjs, claude-coding.cjs) from the v2/ and ordinary-v2/ folders of kept-data/2026-12-07-release-qualification.zip into follow-up/unification/drivers/. 2. Port public coding, the research-queue controller and the 75-check fixture to Claude Code; port queue handoff and median() to Codex. Every driver installs its setup with tools/install.cjs. 3. Both handoff drivers: add the committed result file to the pass rule (claude-queue.cjs line 110 leaves it out). 4. Dry-check each port with a stub worker that makes no model call: compare staged input hashes, time limit and grader with the original's, and check the stub's empty result grades as a fail. Run a zero-model replay of the research-queue port. 5. Commit.
