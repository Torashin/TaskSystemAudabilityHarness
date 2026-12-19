---
id: "127"
title: Add installer options for an install wizard
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/tools/**
  - harness/task-system/tests/**
  - harness/core/**
  - README.md
  - FINDINGS.md
created: 2026-12-19
---
# Add installer options for an install wizard

## Goal

Let install.cjs choose providers, skills, env values, disabled hooks and output style, with defaults unchanged

## Plan

1. New tools/install-options.cjs: parse, validate, lists. 2. install.cjs: providers, skill catalogue, env file and settings, output style. 3. coding-profile.cjs: providers, catalogue link, launcher env. 4. dispatch.cjs: read harness-env.json, honour ECC_DISABLED_HOOKS. 5. uninstall.cjs per provider. 6. Tests, README, FINDINGS, suite.

## Files

- FINDINGS.md (+4 -0, 1072 lines)
- README.md (+6 -0, 584 lines)
- harness/task-system/tests/test_install_options.js (+284 -0, 284 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -1, 187 lines)
- harness/tools/coding-profile.cjs (+87 -32, 290 lines)
- harness/tools/dispatch.cjs (+12 -2, 315 lines)
- harness/tools/install-options.cjs (+125 -0, 125 lines)
- harness/tools/install-skill-config.cjs (+3 -1, 117 lines)
- harness/tools/install.cjs (+78 -46, 209 lines)
- harness/tools/superpowers.cjs (+4 -3, 69 lines)
- harness/tools/uninstall.cjs (+8 -5, 55 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js (in harness/) -> 485 tests, 483 pass, 0 fail, 2 skip; node tools/validate.cjs -> status pass, 21 checks`
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_options.js::--help names every flag, harness/task-system/tests/test_install_options.js::the module lists what the wizard may offer, harness/task-system/tests/test_install_options.js::refuses , harness/task-system/tests/test_install_options.js::--providers claude leaves the Codex home alone, and uninstall restores it, harness/task-system/tests/test_install_options.js::--providers codex skips Claude settings, links and instructions, harness/task-system/tests/test_install_options.js::--exclude-skills links a filtered catalogue that keeps synced and .trash, and a plain reinstall restores the full folder, harness/task-system/tests/test_install_options.js::--exclude-skills combines with --superpowers and keeps a skill the owner added, harness/task-system/tests/test_install_options.js::--env and --disable-hooks reach Claude settings, both assistants\, and 6 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 276 words
- repo structure, begin → now: code files 529 → 531; lines 70,048 → 70,560; median length 94; 90th percentile length 263 → 269; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,875 → 3,883; internal imports 893 → 895; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (59 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Stage 2: the wizard itself. Reinstalling with fewer --providers leaves the other assistant's earlier links in place (recorded for uninstall). tools/coding-profile.cjs main() ACP env does not carry overrides; the profile's harness-env.json covers hooks.
