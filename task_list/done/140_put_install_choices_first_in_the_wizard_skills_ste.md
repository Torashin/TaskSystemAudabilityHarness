---
id: "140"
title: Put install choices first in the wizard skills step
status: done
session: 01a29076-56a3-77d2-bfc5-fe17538bd86b
files:
  - harness/tools/wizard-skills.cjs
  - harness/tools/wizard.cjs
  - harness/task-system/tests/test_skill_sources.js
  - harness/task-system/tests/test_wizard.js
  - harness/task-system/tests/test_wizard_existing.js
  - README.md
created: 2026-12-19
---
# Put install choices first in the wizard skills step

## Goal

Let users accept the skills selection or make the available changes directly.

## Plan

1. Show actions in the skills step and move informational details into the install summary. 2. Verify the default and customized dry runs in an isolated worktree.

## Files

- README.md (+1 -1, 600 lines)
- harness/task-system/tests/test_skill_sources.js (+26 -19, 208 lines)
- harness/task-system/tests/test_wizard.js (+2 -1, 227 lines)
- harness/tools/wizard-skills.cjs (+21 -34, 104 lines)
- harness/tools/wizard.cjs (+8 -10, 174 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js in isolated worktree with ECC_TASK_FLOW unset -> 529 pass, 2 skipped; node tools/validate.cjs -> 21 checks pass; node --test --test-name-pattern ^wizard: harness/task-system/tests/test_skill_sources.js in main checkout -> 4 pass; wizard --dry-run in main checkout -> Enter selects Continue and passes --skills experiment-queue; git diff --check -> pass`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_skill_sources.js::wizard: the skills step shows actions and the summary shows what each assistant gets, harness/task-system/tests/test_skill_sources.js::wizard: without synced skills, continue is the second choice
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.64)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 163 words
- repo structure, begin → now: code files 560; lines 74,678 → 74,671; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 933; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Wizard changes are uncommitted.
