---
verdict: adopted
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 93
id: u2-parity
title: Parity tests on installed homes that fail if the models' harnesses split again
status: done
rank: 5
waits_on: u2-installer:adopted
adopt_if: the new test passes here and fails on f7cc183, and the suite and validator pass
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Parity tests on installed homes that fail if the models' harnesses split again

## Goal

Tests compare what each assistant actually loads, with Superpowers on and off (PLAN.md Step 1).

## Plan

1. Add to harness/task-system/tests/test_harness_invariants.js a test that runs tools/install.cjs into two scratch homes, Superpowers off and on (a fixture Superpowers folder). In each, compare for Claude Code and Codex: the instruction file apart from installed paths, the file experiment-queue resolves to, the enabled harness skills (Codex skills.config, Claude Code skillOverrides) and the registered hook events with their dispatch command. 2. Run it on this tree (pass) and on a scratch checkout of f7cc183, where the Codex install is its install-codex-lean.cjs (fail). 3. cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js && node tools/validate.cjs. 4. Commit.
