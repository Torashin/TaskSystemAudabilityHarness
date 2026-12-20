---
id: "135"
title: Hide and trim harness skills in the isolated profile
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/tools/install.cjs
  - harness/tools/coding-profile.cjs
  - harness/tools/install-skill-config.cjs
  - harness/tools/skill-catalog*.cjs
  - harness/core/skills.json
  - harness/task-system/tests/test_install_skill_visibility.js
  - harness/task-system/tests/test_coding_profile.js
  - harness/README.md
  - harness/tools/skill-visibility.cjs
  - harness/tools/install-skills.cjs
  - harness/task-system/tests/test_install_profile.js
  - harness/tools/skill-groups.cjs
  - harness/task-system/tests/test_wizard.js
  - harness/task-system/tests/test_review_regressions.js
  - harness/tools/detach-coding-profile.cjs
created: 2026-12-19
---
# Hide and trim harness skills in the isolated profile

## Goal

The isolated coding profile lists only the skills core/skills.json names, Claude gets no Codex-only source-command copies, and broken skills are not installed

## Plan

1. Apply skillOverrides and Codex disables in the isolated path; test. 2. Keep source-command-* out of Claude's catalog; test. 3. Sub-agent audit of broken skills and commands; retire them in core/skills.json; test. 4. Full suite, validate, reinstall, count listed skills.

## Files

- harness/README.md (+13 -0, 657 lines)
- harness/core/skills.json (+10 -1, 15 lines)
- harness/task-system/tests/test_coding_profile.js (+2 -2, 111 lines)
- harness/task-system/tests/test_install_profile.js (+17 -2, 196 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+24 -1, 133 lines)
- harness/task-system/tests/test_review_regressions.js (+1 -1, 187 lines)
- harness/task-system/tests/test_wizard.js (+11 -5, 227 lines)
- harness/tools/detach-coding-profile.cjs (+2 -1, 118 lines)
- harness/tools/install-skill-config.cjs (+4 -2, 121 lines)
- harness/tools/install-skills.cjs (+2 -1, 45 lines)
- harness/tools/install.cjs (+38 -18, 227 lines)
- harness/tools/skill-groups.cjs (+3 -1, 35 lines)
- harness/tools/skill-visibility.cjs (+49 -0, 49 lines)

## Checked

- `clean worktree of HEAD plus this diff: node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 529 pass, 2 skipped, 1 fail (smoke queue context budget, also fails on unchanged HEAD); node tools/validate.cjs -> pass 21; live profile reinstall -> Claude overrides 205 user-invocable-only + 22 off, Claude catalogue 151 with 0 source-command, Codex 225 disabled entries; claude -p --model haiku in the profile listed 51 skills, experiment-queue the only harness one (about 340 before); stream-json init slash_commands lacks multi-plan, keeps grill and tdd-workflow; Sonnet review found 3 defects (detach ignored off/name-only, record lost the other provider, half-written profile on Codex failure), all fixed and tested`
- cost: 19 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_skill_visibility.js::core/skills.json tiers map to Claude overrides, Codex listing and unlinked folders, harness/task-system/tests/test_wizard.js::the wizard does not offer retired skills or their command copies
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 313 words
- repo structure, begin → now: code files 561 → 562; lines 76,946 → 77,065; median length 96; 90th percentile length 275; over 400 lines 31; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 7,733; internal imports 928 → 933; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

1. nameOnly is empty: choose which skills Claude should see by name. 2. clarify-task, plan-to-tasks, night-shift, language-pass and readability read ~/.claude/rules/*.md, which no install links: separate fix. 3. smoke queue test fails on HEAD (context 2203 bytes, budget 2154). 4. In the main folder 4 wizard/withhold tests fail because the ignored harness/skills/synced folder exists there; they pass in a clean worktree. 5. Not committed.
