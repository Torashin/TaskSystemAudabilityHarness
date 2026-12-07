---
id: "89"
title: One queue guide for both assistants, keeping every owner control
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-queue-guide
files:
  - harness/skills/experiment-queue/SKILL.md
  - harness/core/codex-queue/SKILL.md
  - harness/task-system/tests/test_queue_guide.js
  - harness/tools/install-codex-lean.cjs
  - harness/task-system/tests/test_install_codex_lean.js
created: 2026-12-07
---
# One queue guide for both assistants, keeping every owner control

## Goal

Both assistants load skills/experiment-queue/SKILL.md, built from the short Codex guide with every owner control the long guide has; core/codex-queue/ is gone (PLAN.md Step 1).

Adopt if: the suite and validator pass, both installs resolve experiment-queue to skills/experiment-queue/SKILL.md, and the new test finds every owner control

## Plan

1. Diff core/codex-queue/SKILL.md (405 words) against skills/experiment-queue/SKILL.md (1,644 words). 2. Rewrite skills/experiment-queue/SKILL.md from the short guide. Keep every owner control the long guide has, exercised or not: cancelling a running item (queue skip on a taken item), taking over an ended session (queue lane --replace, adopt), closing an ended session's records, deciding proposals (queue rank, queue skip), leaving the queue (queue leave), interactive and unattended modes, and proposing from a research session (queue add --proposed). 3. Add a test that the guide names each of those commands. 4. Point install-codex-lean.cjs at skills/experiment-queue; delete core/codex-queue/. 5. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 6. Commit.

## Files

- harness/core/codex-queue/SKILL.md (+0 -18, 0 lines)
- harness/skills/experiment-queue/SKILL.md (+15 -57, 28 lines)
- harness/task-system/tests/test_install_codex_lean.js (+1 -0, 99 lines)
- harness/task-system/tests/test_queue_guide.js (+15 -0, 15 lines)
- harness/tools/install-codex-lean.cjs (+1 -1, 119 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the suite and validator pass, both installs resolve experiment-queue to skills/experiment-queue/SKILL.md, and the new test finds every owner control); result task_list/checks/89.json sha256 517da61a4921; row in task_list/results.jsonl. Commit task_list/checks/89.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_queue_guide.js::the shared queue guide covers the owner controls, including takeover and closing records alone
- new duplicate blocks: 0
- complexity share (functions over 10): 0.35 (was 0.35)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 662 words
- repo structure, last commit → now: code files 375 → 378; lines 52,131 → 52,259; median length 92 → 90; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

None.
