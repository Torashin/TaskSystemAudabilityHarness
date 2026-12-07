---
id: "94"
title: Port every paid check to both assistants and dry-check the ports
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-ports
files:
  - follow-up/unification/drivers/**
  - follow-up/unification/tests/**
  - follow-up/unification/drivers/ordinary75.cjs
  - follow-up/unification/tests/ordinary75.test.cjs
  - .gitattributes
  - PLAN.md
created: 2026-12-07
---
# Port every paid check to both assistants and dry-check the ports

## Goal

Every Step 3 check has a driver on Claude Code and on Codex with the same inputs, limits and grader, checked with no model call (PLAN.md Step 2).

Adopt if: every port's dry check passes and the research-queue replay passes

## Plan

1. Copy the original drivers and graders (dag.cjs, grade-dag.py, research-frozen.cjs, grade.cjs, claude-queue.cjs, ordinary.cjs, grade-retest.cjs, claude-coding.cjs) from the v2/ and ordinary-v2/ folders of kept-data/2026-12-07-release-qualification.zip into follow-up/unification/drivers/. 2. Port public coding, the research-queue controller and the 75-check fixture to Claude Code; port queue handoff and median() to Codex. Every driver installs its setup with tools/install.cjs. 3. Both handoff drivers: add the committed result file to the pass rule (claude-queue.cjs line 110 leaves it out). 4. Dry-check each port with a stub worker that makes no model call: compare staged input hashes, time limit and grader with the original's, and check the stub's empty result grades as a fail. Run a zero-model replay of the research-queue port. 5. Commit.

## Files

- .gitattributes (+5 -0, 11 lines)
- PLAN.md (+1 -1, 142 lines)
- follow-up/unification/drivers/claude.cjs (+64 -0, 64 lines)
- follow-up/unification/drivers/codex.cjs (+83 -0, 83 lines)
- follow-up/unification/drivers/frozen-grader.cjs (+12 -0, 12 lines)
- follow-up/unification/drivers/handoff.cjs (+69 -0, 69 lines)
- follow-up/unification/drivers/materials.cjs (+45 -0, 45 lines)
- follow-up/unification/drivers/median.cjs (+74 -0, 74 lines)
- follow-up/unification/drivers/one-turn.cjs (+48 -0, 48 lines)
- follow-up/unification/drivers/ordinary75.cjs (+58 -0, 58 lines)
- follow-up/unification/drivers/original-drivers.zip (+0 -0, 0 lines)
- follow-up/unification/drivers/original/grade-dag.py (+68 -0, 68 lines)
- follow-up/unification/drivers/pin.cjs (+60 -0, 60 lines)
- follow-up/unification/drivers/private-tools.cjs (+105 -0, 105 lines)
- follow-up/unification/drivers/public-grade.py (+51 -0, 51 lines)
- follow-up/unification/drivers/public.cjs (+42 -0, 42 lines)
- follow-up/unification/drivers/research.cjs (+99 -0, 99 lines)
- follow-up/unification/drivers/run.cjs (+147 -0, 147 lines)
- follow-up/unification/tests/codex-setup.test.cjs (+52 -0, 52 lines)
- follow-up/unification/tests/entry.test.cjs (+62 -0, 62 lines)
- follow-up/unification/tests/ordinary75.test.cjs (+69 -0, 69 lines)
- follow-up/unification/tests/public-research.test.cjs (+148 -0, 148 lines)
- follow-up/unification/tests/test-one-turn.cjs (+120 -0, 120 lines)
- follow-up/unification/tests/test-private-tools.cjs (+94 -0, 94 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs && cd .. && node --test --test-concurrency=1 follow-up/unification/tests/*.cjs' -> exit 0`
- verdict: adopted (adopt if: every port's dry check passes and the research-queue replay passes); result task_list/checks/94.json sha256 3261f34b5233; row in task_list/results.jsonl. Commit task_list/checks/94.json with the work: an item that needs this result starts once it is committed
- cost: 34 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/codex-setup.test.cjs::both staged Codex profiles expose their installed hooks without starting a model, follow-up/unification/tests/entry.test.cjs::a cancellation on a taken item blocks a new paid start, follow-up/unification/tests/entry.test.cjs::later runs cannot raise either recorded campaign limit, follow-up/unification/tests/entry.test.cjs::a missing instruction file or failed startup hook invalidates a Claude comparison, follow-up/unification/tests/entry.test.cjs::the paid schedule contains 26 new Codex runs and 34 new Claude runs, follow-up/unification/tests/entry.test.cjs::each comparison follows alternating rounds and counts incomplete attempts toward both caps, follow-up/unification/tests/ordinary75.test.cjs::ordinary coding grades , follow-up/unification/tests/public-research.test.cjs::the empty public worker gets the archived checkpoint and scores zero on 33 official checks, and 11 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 225 words
- repo structure, last commit → now: code files 379 → 400; lines 52,409 → 53,979; median length 92 → 89; 90th percentile length 282 → 271; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,746 → 3,758; internal imports 451 → 486; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None.
