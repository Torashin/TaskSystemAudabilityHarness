---
id: "17"
title: Make the harness portable, testable on every OS, and measurable
status: done
session: 2bd65cb0-4dd0-4909-bd8b-e95738c2cfc0
files:
  - harness/tools/render.cjs
  - harness/core/machine.md
  - harness/tools/propagation.cjs
  - harness/tools/propagation-state.cjs
  - harness/tools/propagation-recovery-test.cjs
  - harness/task-system/tests/test_instruction_load.js
  - tools/deploy-harness.cjs
  - tools/deploy-harness-selftest.cjs
  - tools/analyse.cjs
  - tools/evaluate.cjs
  - tools/prepare.cjs
  - tools/runner.cjs
  - harness/tools/bootstrap.cjs
  - harness/import-report.json
  - harness/instructions/legacy-custom-hooks.json
  - harness/instructions/codex-original.md
  - harness/core/policy.json
  - harness/README.md
  - harness/task-system/tests/test_machine_paths.js
  - harness/checks/python.cjs
  - harness/checks/complexity.cjs
  - harness/checks/deadcode.cjs
  - harness/checks/run.cjs
  - harness/task-system/tests/test_install_version.js
  - harness/task-system/tests/test_harness_invariants.js
  - .github/workflows/harness.yml
  - README.md
  - docs/maintenance.md
  - harness/task-system/usage.js
  - harness/task-system/lean.js
  - harness/task-system/task.js
  - harness/checks/structure.cjs
  - harness/task-system/report.js
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_structure.js
  - harness/task-system/tests/test_report.js
  - FINDINGS.md
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_usage.js
  - harness/checks/duplicates.cjs
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_owner.js
created: 2026-11-20
---
# Make the harness portable, testable on every OS, and measurable

## Goal

The harness carries no owner paths, installs and passes its tests the same on macOS, Linux and Windows, and each record plus task.js report show priced cost, repo structure before and after, and what the gates refused

## Plan

1. Paths: machine notes move to an untracked ~/.agents/harness-local.md; render upper-cases the drive letter; deploy finds the installed copy and refuses when it is harness/ itself; Study 1 tools use the home folder; bootstrap.cjs and its three outputs removed; a test refuses home-folder paths. 2. Portability: checks find python3 or python; tests stop reading the installed copy and skip the version tests without the tagged history; CI on Ubuntu, macOS and Windows; README gets macOS and Linux commands. 3. Measures: tokens priced by kind; repo structure (file length, folders, repeated blocks, imports, cycles) before and after in each record; finish refusals journaled; hook log gains the repo folder and message size; task.js report rolls up records, journal and hook log, with --history for weekly structure from git. 4. Docs; full tests on Windows and in WSL Ubuntu.

## Files

- .github/workflows/harness.yml (+55 -0, 55 lines)
- FINDINGS.md (+6 -0, 766 lines)
- README.md (+47 -20, 199 lines)
- docs/maintenance.md (+16 -3, 90 lines)
- harness/README.md (+20 -3, 437 lines)
- harness/checks/complexity.cjs (+2 -1, 123 lines)
- harness/checks/deadcode.cjs (+2 -1, 45 lines)
- harness/checks/duplicates.cjs (+1 -1, 40 lines)
- harness/checks/python.cjs (+18 -0, 18 lines)
- harness/checks/run.cjs (+10 -5, 104 lines)
- harness/checks/structure.cjs (+149 -0, 149 lines)
- harness/core/machine.md (+0 -16, 0 lines)
- harness/core/policy.json (+1 -1, 60 lines)
- harness/import-report.json (+0 -250, 0 lines)
- harness/instructions/legacy-custom-hooks.json (+0 -129, 0 lines)
- harness/task-system/lean.js (+11 -9, 241 lines)
- harness/task-system/report.js (+182 -0, 182 lines)
- harness/task-system/task.js (+1 -1, 942 lines)
- harness/task-system/tests/test_harness_invariants.js (+8 -6, 240 lines)
- harness/task-system/tests/test_install_version.js (+8 -2, 128 lines)
- harness/task-system/tests/test_instruction_load.js (+13 -2, 62 lines)
- harness/task-system/tests/test_lean_checks.js (+7 -0, 97 lines)
- harness/task-system/tests/test_lean_flow.js (+5 -1, 213 lines)
- harness/task-system/tests/test_lean_owner.js (+1 -1, 204 lines)
- harness/task-system/tests/test_machine_paths.js (+30 -0, 30 lines)
- harness/task-system/tests/test_report.js (+87 -0, 87 lines)
- harness/task-system/tests/test_structure.js (+83 -0, 83 lines)
- harness/task-system/tests/test_usage.js (+12 -0, 104 lines)
- harness/task-system/usage.js (+33 -5, 194 lines)
- harness/tools/bootstrap.cjs (+0 -62, 0 lines)
- harness/tools/dispatch.cjs (+8 -5, 282 lines)
- harness/tools/propagation-recovery-test.cjs (+2 -2, 21 lines)
- harness/tools/propagation-state.cjs (+1 -1, 60 lines)
- harness/tools/propagation.cjs (+1 -1, 84 lines)
- harness/tools/render.cjs (+14 -3, 80 lines)
- tools/analyse.cjs (+2 -1, 62 lines)
- tools/deploy-harness-selftest.cjs (+16 -0, 119 lines)
- tools/deploy-harness.cjs (+15 -2, 97 lines)
- tools/evaluate.cjs (+3 -2, 38 lines)
- tools/prepare.cjs (+5 -4, 242 lines)
- tools/runner.cjs (+4 -3, 444 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> Windows 232 pass, 0 fail, 2 skipped; same in WSL Ubuntu on a copy -> 231 pass, 0 fail, 3 skipped; node --test test_install_version.js in a clone of harness-history.bundle -> 2 pass on Windows and Ubuntu; install.cjs, validate.cjs, uninstall.cjs in a scratch home -> validate pass, 23 checks, on Windows and Ubuntu; node --test tools/deploy-harness-selftest.cjs -> 7 pass; node tools/validate.cjs on this PC's live install -> pass, 23 checks; node --test test_structure.js test_report.js after moving spawnSync into the tests that use it -> 9 pass`
- cost: 26 min from begin to finish; Claude tokens priced as 3,903,481 input tokens (input ×1: 190; cache write ×1.25: 0, ×2: 173,723; cache read ×0.1: 29,791,495; output ×5: 115,339); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.58)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1910 words: bold-labels "4 items"
- over 800 lines, not grown: harness/task-system/task.js (942, was 942)
- repo structure, last commit → now: code files 266 → 271; lines 40,109 → 40,722; median length 92 → 94; 90th percentile length 313 → 309; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,725 → 3,677; internal imports 241 → 249; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. macOS not run: .github/workflows/harness.yml runs there once pushed, and nothing is committed or pushed (owner's call). 2. This PC still runs the harness straight from harness/ here, so saved edits are live at once; docs/maintenance.md 'Install from a separate copy' separates them (changes the ~/.claude links: owner's call). 3. ~/.agents/harness-local.md on this PC holds the old machine.md notes unchanged (graphify, ffmpeg h264_mf); check they fit this PC. 4. Listings: 84 commands also listed as source-command-* skills, about 57,000 characters of listings per session; trimming is the owner's call, task.js report shows the before and after. 5. tools/runner-selftest.cjs still stops at Study 1's frozen protocol.json, which pins a Codex binary on the old PC. 6. Harness not tagged; this would be v2.2.
