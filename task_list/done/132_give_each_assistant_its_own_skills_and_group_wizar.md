---
id: "132"
title: Give each assistant its own skills and group wizard skills by source
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/**
  - harness/core/**
  - harness/task-system/tests/**
  - README.md
  - FINDINGS.md
created: 2026-12-19
---
# Give each assistant its own skills and group wizard skills by source

## Goal

Claude and Codex each get their own skills catalogue; claude.ai synced skills live in Claude's install, Codex shares them by default or withholds named ones; the wizard groups skills by source.

## Plan

1. skill-catalogs.cjs builds per-assistant catalogues. 2. synced-skills.cjs finds, moves and shares synced skills. 3. install, coding-profile, uninstall, detach use them. 4. --codex-withhold-synced option and record. 5. Wizard source menu and summary. 6. Tests, docs, suite, validate.

## Files

- FINDINGS.md (+1 -0, 1075 lines)
- README.md (+3 -1, 599 lines)
- harness/task-system/tests/test_install_options.js (+24 -18, 290 lines)
- harness/task-system/tests/test_install_profile.js (+2 -1, 181 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+2 -2, 110 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -1, 187 lines)
- harness/task-system/tests/test_skill_sources.js (+201 -0, 201 lines)
- harness/task-system/tests/test_superpowers_install.js (+9 -8, 68 lines)
- harness/task-system/tests/test_uninstall.js (+1 -1, 132 lines)
- harness/task-system/tests/test_wizard.js (+6 -6, 163 lines)
- harness/tools/coding-profile.cjs (+5 -5, 290 lines)
- harness/tools/detach-coding-profile.cjs (+6 -3, 117 lines)
- harness/tools/install-options.cjs (+20 -6, 139 lines)
- harness/tools/install-skill-config.cjs (+4 -2, 119 lines)
- harness/tools/install-skills.cjs (+44 -0, 44 lines)
- harness/tools/install.cjs (+25 -27, 207 lines)
- harness/tools/skill-catalogs.cjs (+78 -0, 78 lines)
- harness/tools/skill-describe.cjs (+20 -0, 20 lines)
- harness/tools/skill-groups.cjs (+3 -18, 25 lines)
- harness/tools/superpowers.cjs (+1 -45, 25 lines)
- harness/tools/synced-skills.cjs (+123 -0, 123 lines)
- harness/tools/uninstall.cjs (+15 -1, 69 lines)
- harness/tools/wizard-answers.cjs (+5 -3, 80 lines)
- harness/tools/wizard-existing.cjs (+2 -2, 134 lines)
- harness/tools/wizard-skills.cjs (+60 -6, 104 lines)
- harness/tools/wizard.cjs (+19 -4, 176 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 524 tests, 522 pass, 0 fail, 2 skip; node tools/validate.cjs -> pass, 21 checks; test_skill_sources.js 11 tests incl. parity with fake synced; codex app-server skills/list found nested synced links`
- cost: 13 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_options.js::--exclude-skills filters each assistant\, harness/task-system/tests/test_skill_sources.js::system-wide: each assistant has its own catalogue and the old synced skills move into Claude\, harness/task-system/tests/test_skill_sources.js::default: Codex sees every synced skill, including one the Claude app adds later, harness/task-system/tests/test_skill_sources.js::withholding one: Codex loses it and keeps the rest, Claude keeps all; bad names and non-Codex installs are refused, harness/task-system/tests/test_skill_sources.js::reinstall keeps synced skills in place and uninstall loses none, harness/task-system/tests/test_skill_sources.js::a real synced folder from an earlier non-harness setup moves in with a copy in the backup, harness/task-system/tests/test_skill_sources.js::isolated: separate catalogues in the profile, synced moved out of the harness, and uninstall keeps them, harness/task-system/tests/test_skill_sources.js::the harness parity check does not depend on harness/skills/synced, and 4 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 348 words
- repo structure, begin → now: code files 542 → 547; lines 71,673 → 72,190; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,897 → 3,903; internal imports 915 → 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (62 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Detach tool's catalogue handling has no dedicated test; real-home install not run (by instruction)
