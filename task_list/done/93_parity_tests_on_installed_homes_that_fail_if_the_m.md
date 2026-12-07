---
id: "93"
title: Parity tests on installed homes that fail if the models' harnesses split again
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-parity
files:
  - harness/task-system/tests/test_harness_invariants.js
  - harness/task-system/tests/installed-parity.cjs
created: 2026-12-07
---
# Parity tests on installed homes that fail if the models' harnesses split again

## Goal

Tests compare what each assistant actually loads, with Superpowers on and off (PLAN.md Step 1).

Adopt if: the new test passes here and fails on f7cc183, and the suite and validator pass

## Plan

1. Add to harness/task-system/tests/test_harness_invariants.js a test that runs tools/install.cjs into two scratch homes, Superpowers off and on (a fixture Superpowers folder). In each, compare for Claude Code and Codex: the instruction file apart from installed paths, the file experiment-queue resolves to, the enabled harness skills (Codex skills.config, Claude Code skillOverrides) and the registered hook events with their dispatch command. 2. Run it on this tree (pass) and on a scratch checkout of f7cc183, where the Codex install is its install-codex-lean.cjs (fail). 3. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 4. Commit.

## Files

- harness/task-system/tests/installed-parity.cjs (+95 -0, 95 lines)
- harness/task-system/tests/test_harness_invariants.js (+6 -0, 249 lines)

## Checked

- `& 'C:/Program Files/Git/bin/bash.exe' -c 'cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs' -> exit 0`
- verdict: adopted (adopt if: the new test passes here and fails on f7cc183, and the suite and validator pass); result task_list/checks/93.json sha256 2a4a38f71c6f; row in task_list/results.jsonl. Commit task_list/checks/93.json with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 199 words
- repo structure, last commit → now: code files 378 → 396; lines 52,308 → 53,571; median length 92 → 89; 90th percentile length 282 → 275; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,746 → 3,832; internal imports 448 → 456; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

None.
