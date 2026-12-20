---
id: "138"
title: List installed skills with their descriptions
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/tools/skill-visibility.cjs
  - harness/core/skills.json
  - harness/task-system/tests/test_install_profile.js
  - harness/task-system/tests/test_install_skill_visibility.js
  - harness/task-system/tests/test_install_options.js
  - harness/README.md
created: 2026-12-19
---
# List installed skills with their descriptions

## Goal

Claude sees the name and description of every installed skill, not the name alone

## Plan

1. wantedOverrides sets no override for installed skills. 2. Update tests and docs. 3. Run affected tests and the full suite, reinstall the profile.

## Files

- harness/README.md (+2 -2, 671 lines)
- harness/core/skills.json (+1 -1, 6 lines)
- harness/task-system/tests/test_install_options.js (+3 -2, 296 lines)
- harness/task-system/tests/test_install_profile.js (+4 -4, 200 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+1 -1, 130 lines)
- harness/tools/skill-visibility.cjs (+4 -3, 43 lines)

## Checked

- `node --test of the 4 install and wizard test files -> pass; full suite in a clean worktree -> 531 tests, 528 pass, 2 skipped, 1 fail (smoke queue context budget, fails on HEAD too)`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_profile.js::install lists installed skills in full, hides commands, keeps the queue skill, stock names and the owner\
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 143 words
- repo structure, begin → now: code files 560; lines 74,666 → 74,668; median length 96; 90th percentile length 269; over 400 lines 29; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 7,683; internal imports 932; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Pick your skills with the wizard; each one you pick will now show its description to Claude. Nothing committed.
