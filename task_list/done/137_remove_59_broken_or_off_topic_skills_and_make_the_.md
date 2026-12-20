---
id: "137"
title: Remove 59 broken or off-topic skills and make the wizard install only what the harness needs
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/skills/**
  - harness/commands/**
  - harness/core/skills.json
  - harness/core/skill-groups.json
  - harness/tools/skill-visibility.cjs
  - harness/tools/install.cjs
  - harness/tools/install-skills.cjs
  - harness/tools/install-skill-config.cjs
  - harness/tools/skill-groups.cjs
  - harness/tools/wizard-answers.cjs
  - harness/tools/wizard-skill-sets.cjs
  - harness/tools/wizard-skills.cjs
  - harness/tools/detach-coding-profile.cjs
  - harness/task-system/tests/**
  - harness/README.md
  - harness/agents/conversation-analyzer.md
  - README.md
created: 2026-12-19
---
# Remove 59 broken or off-topic skills and make the wizard install only what the harness needs

## Goal

Delete the 59 items the skill review marked Remove; installed skills are listed by name, unchosen ones are not installed, and the wizard starts from the harness's own needs

## Plan

1. Delete the 30 skill folders, 29 commands and their Codex copies. 2. Drop the retired tier. 3. Selected skills name-only, selected commands typed-only, unselected commands off; Codex enables selected skills. 4. Wizard default excludes everything but the locked skills. 5. Tidy dangling mentions. 6. Tests, full suite, reinstall.

## Files

- README.md (+2 -1, 600 lines)
- harness/README.md (+14 -0, 671 lines)
- harness/agents/conversation-analyzer.md (+1 -1, 52 lines)
- harness/commands/agent-sort.md (+0 -23, 0 lines)
- harness/commands/checkpoint.md (+1 -1, 74 lines)
- harness/commands/claw.md (+0 -23, 0 lines)
- harness/commands/context-budget.md (+0 -23, 0 lines)
- harness/commands/cpp-build.md (+1 -1, 173 lines)
- harness/commands/cpp-test.md (+1 -1, 251 lines)
- harness/commands/devfleet.md (+0 -23, 0 lines)
- harness/commands/docs.md (+0 -23, 0 lines)
- harness/commands/e2e.md (+0 -268, 0 lines)
- harness/commands/eval.md (+0 -23, 0 lines)
- harness/commands/evolve.md (+0 -178, 0 lines)
- harness/commands/flutter-build.md (+1 -1, 164 lines)
- harness/commands/flutter-test.md (+1 -1, 144 lines)
- harness/commands/go-build.md (+1 -1, 183 lines)
- harness/commands/go-test.md (+1 -1, 268 lines)
- harness/commands/hookify-configure.md (+0 -14, 0 lines)
- harness/commands/hookify-help.md (+0 -46, 0 lines)
- harness/commands/hookify-list.md (+0 -21, 0 lines)
- harness/commands/hookify.md (+0 -50, 0 lines)
- harness/commands/instinct-export.md (+0 -66, 0 lines)
- harness/commands/instinct-import.md (+0 -114, 0 lines)
- harness/commands/instinct-status.md (+0 -59, 0 lines)
- harness/commands/jira.md (+2 -2, 106 lines)
- harness/commands/kotlin-build.md (+1 -1, 174 lines)
- harness/commands/kotlin-test.md (+1 -1, 312 lines)
- harness/commands/multi-backend.md (+0 -158, 0 lines)
- harness/commands/multi-execute.md (+0 -315, 0 lines)
- harness/commands/multi-frontend.md (+0 -158, 0 lines)
- harness/commands/multi-plan.md (+0 -268, 0 lines)
- harness/commands/multi-workflow.md (+0 -191, 0 lines)
- harness/commands/orchestrate.md (+0 -135, 0 lines)
- harness/commands/plan.md (+1 -1, 117 lines)
- harness/commands/projects.md (+0 -39, 0 lines)
- harness/commands/promote.md (+0 -41, 0 lines)
- harness/commands/prompt-optimize.md (+0 -23, 0 lines)
- harness/commands/prune.md (+0 -31, 0 lines)
- harness/commands/python-review.md (+1 -1, 297 lines)
- harness/commands/rules-distill.md (+0 -20, 0 lines)
- harness/commands/rust-build.md (+1 -1, 187 lines)
- harness/commands/rust-test.md (+1 -1, 308 lines)
- harness/commands/skill-create.md (+0 -31, 143 lines)
- harness/commands/skill-health.md (+0 -54, 0 lines)
- harness/commands/tdd.md (+0 -231, 0 lines)
- harness/commands/verify.md (+0 -24, 0 lines)
- harness/core/skill-groups.json (+8 -38, 345 lines)
- harness/core/skills.json (+1 -10, 6 lines)
- harness/skills/agent-introspection-debugging/SKILL.md (+0 -1, 152 lines)
- harness/skills/agent-sort/SKILL.md (+0 -215, 0 lines)
- harness/skills/automation-audit-ops/SKILL.md (+0 -142, 0 lines)
- harness/skills/autonomous-loops/SKILL.md (+1 -4, 607 lines)
- harness/skills/brand-voice/SKILL.md (+1 -4, 94 lines)
- harness/skills/carrier-relationship-management/SKILL.md (+0 -212, 0 lines)
- harness/skills/configure-ecc/SKILL.md (+0 -367, 0 lines)
- harness/skills/connections-optimizer/SKILL.md (+0 -189, 0 lines)
- harness/skills/content-engine/SKILL.md (+0 -131, 0 lines)
- harness/skills/continuous-agent-loop/SKILL.md (+1 -2, 43 lines)
- harness/skills/continuous-learning-v2/SKILL.md (+0 -365, 0 lines)
- harness/skills/continuous-learning-v2/agents/observer-loop.sh (+0 -282, 0 lines)
- harness/skills/continuous-learning-v2/agents/observer.md (+0 -198, 0 lines)
- harness/skills/continuous-learning-v2/agents/session-guardian.sh (+0 -150, 0 lines)
- harness/skills/continuous-learning-v2/agents/start-observer.sh (+0 -244, 0 lines)
- harness/skills/continuous-learning-v2/config.json (+0 -8, 0 lines)
- harness/skills/continuous-learning-v2/hooks/observe.sh (+0 -428, 0 lines)
- harness/skills/continuous-learning-v2/scripts/detect-project.sh (+0 -228, 0 lines)
- harness/skills/continuous-learning-v2/scripts/instinct-cli.py (+0 -1426, 0 lines)
- harness/skills/continuous-learning-v2/scripts/test_parse_instinct.py (+0 -984, 0 lines)
- harness/skills/continuous-learning/SKILL.md (+0 -123, 0 lines)
- harness/skills/continuous-learning/config.json (+0 -18, 0 lines)
- harness/skills/continuous-learning/evaluate-session.sh (+0 -69, 0 lines)
- harness/skills/crosspost/SKILL.md (+0 -111, 0 lines)
- harness/skills/customer-billing-ops/SKILL.md (+0 -140, 0 lines)
- harness/skills/customs-trade-compliance/SKILL.md (+0 -263, 0 lines)
- harness/skills/dmux-workflows/SKILL.md (+0 -191, 0 lines)
- harness/skills/ecc-tools-cost-audit/SKILL.md (+0 -160, 0 lines)
- harness/skills/email-ops/SKILL.md (+0 -2, 119 lines)
- harness/skills/energy-procurement/SKILL.md (+0 -228, 0 lines)
- harness/skills/eval-harness/SKILL.md (+4 -13, 261 lines)
- harness/skills/fal-ai-media/SKILL.md (+0 -1, 283 lines)
- harness/skills/finance-billing-ops/SKILL.md (+0 -127, 0 lines)
- harness/skills/hookify-rules/SKILL.md (+0 -128, 0 lines)
- harness/skills/inventory-demand-planning/SKILL.md (+0 -247, 0 lines)
- harness/skills/investor-materials/SKILL.md (+0 -96, 0 lines)
- harness/skills/investor-outreach/SKILL.md (+0 -91, 0 lines)
- harness/skills/iterative-retrieval/SKILL.md (+0 -1, 210 lines)
- harness/skills/lead-intelligence/SKILL.md (+0 -321, 0 lines)
- harness/skills/lead-intelligence/agents/enrichment-agent.md (+0 -85, 0 lines)
- harness/skills/lead-intelligence/agents/mutual-mapper.md (+0 -75, 0 lines)
- harness/skills/lead-intelligence/agents/outreach-drafter.md (+0 -98, 0 lines)
- harness/skills/lead-intelligence/agents/signal-scorer.md (+0 -60, 0 lines)
- harness/skills/logistics-exception-management/SKILL.md (+0 -222, 0 lines)
- harness/skills/manim-video/SKILL.md (+0 -1, 88 lines)
- harness/skills/messages-ops/SKILL.md (+0 -2, 102 lines)
- harness/skills/nanoclaw-repl/SKILL.md (+0 -33, 0 lines)
- harness/skills/plankton-code-quality/SKILL.md (+0 -236, 0 lines)
- harness/skills/production-scheduling/SKILL.md (+0 -238, 0 lines)
- harness/skills/project-guidelines-example/SKILL.md (+0 -350, 0 lines)
- harness/skills/prompt-optimizer/SKILL.md (+18 -20, 395 lines)
- harness/skills/quality-nonconformance/SKILL.md (+0 -260, 0 lines)
- harness/skills/research-ops/SKILL.md (+0 -2, 110 lines)
- harness/skills/returns-reverse-logistics/SKILL.md (+0 -240, 0 lines)
- harness/skills/skill-stocktake/SKILL.md (+1 -1, 193 lines)
- harness/skills/social-graph-ranker/SKILL.md (+0 -154, 0 lines)
- harness/skills/source-command-agent-sort/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-checkpoint/SKILL.md (+1 -1, 79 lines)
- harness/skills/source-command-claw/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-context-budget/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-cpp-build/SKILL.md (+1 -1, 175 lines)
- harness/skills/source-command-cpp-test/SKILL.md (+1 -1, 253 lines)
- harness/skills/source-command-devfleet/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-docs/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-e2e/SKILL.md (+0 -270, 0 lines)
- harness/skills/source-command-eval/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-evolve/SKILL.md (+0 -178, 0 lines)
- harness/skills/source-command-flutter-build/SKILL.md (+1 -1, 166 lines)
- harness/skills/source-command-flutter-test/SKILL.md (+1 -1, 146 lines)
- harness/skills/source-command-go-build/SKILL.md (+1 -1, 185 lines)
- harness/skills/source-command-go-test/SKILL.md (+1 -1, 270 lines)
- harness/skills/source-command-hookify-configure/SKILL.md (+0 -16, 0 lines)
- harness/skills/source-command-hookify-help/SKILL.md (+0 -48, 0 lines)
- harness/skills/source-command-hookify-list/SKILL.md (+0 -23, 0 lines)
- harness/skills/source-command-hookify/SKILL.md (+0 -52, 0 lines)
- harness/skills/source-command-instinct-export/SKILL.md (+0 -66, 0 lines)
- harness/skills/source-command-instinct-import/SKILL.md (+0 -114, 0 lines)
- harness/skills/source-command-instinct-status/SKILL.md (+0 -59, 0 lines)
- harness/skills/source-command-jira/SKILL.md (+2 -2, 108 lines)
- harness/skills/source-command-kotlin-build/SKILL.md (+1 -1, 176 lines)
- harness/skills/source-command-kotlin-test/SKILL.md (+1 -1, 314 lines)
- harness/skills/source-command-multi-backend/SKILL.md (+0 -163, 0 lines)
- harness/skills/source-command-multi-execute/SKILL.md (+0 -320, 0 lines)
- harness/skills/source-command-multi-frontend/SKILL.md (+0 -163, 0 lines)
- harness/skills/source-command-multi-plan/SKILL.md (+0 -273, 0 lines)
- harness/skills/source-command-multi-workflow/SKILL.md (+0 -196, 0 lines)
- harness/skills/source-command-orchestrate/SKILL.md (+0 -137, 0 lines)
- harness/skills/source-command-plan/SKILL.md (+1 -1, 119 lines)
- harness/skills/source-command-projects/SKILL.md (+0 -39, 0 lines)
- harness/skills/source-command-promote/SKILL.md (+0 -41, 0 lines)
- harness/skills/source-command-prompt-optimize/SKILL.md (+0 -25, 0 lines)
- harness/skills/source-command-prune/SKILL.md (+0 -31, 0 lines)
- harness/skills/source-command-python-review/SKILL.md (+1 -1, 299 lines)
- harness/skills/source-command-rules-distill/SKILL.md (+0 -22, 0 lines)
- harness/skills/source-command-rust-build/SKILL.md (+1 -1, 189 lines)
- harness/skills/source-command-rust-test/SKILL.md (+1 -1, 310 lines)
- harness/skills/source-command-skill-create/SKILL.md (+0 -31, 143 lines)
- harness/skills/source-command-skill-health/SKILL.md (+0 -54, 0 lines)
- harness/skills/source-command-tdd/SKILL.md (+0 -233, 0 lines)
- harness/skills/source-command-verify/SKILL.md (+0 -25, 0 lines)
- harness/skills/strategic-compact/SKILL.md (+0 -1, 130 lines)
- harness/skills/token-budget-advisor/SKILL.md (+1 -3, 131 lines)
- harness/skills/unified-notifications-ops/SKILL.md (+0 -1, 186 lines)
- harness/skills/verification-loop/SKILL.md (+1 -1, 126 lines)
- harness/skills/video-editing/SKILL.md (+0 -1, 309 lines)
- harness/skills/visa-doc-translate/README.md (+0 -86, 0 lines)
- harness/skills/visa-doc-translate/SKILL.md (+0 -117, 0 lines)
- harness/skills/x-api/SKILL.md (+0 -230, 0 lines)
- harness/task-system/tests/installed-parity.cjs (+2 -1, 96 lines)
- harness/task-system/tests/test_install_options.js (+7 -2, 295 lines)
- harness/task-system/tests/test_install_profile.js (+10 -6, 200 lines)
- harness/task-system/tests/test_install_skill_visibility.js (+9 -12, 130 lines)
- harness/task-system/tests/test_skill_sources.js (+7 -7, 201 lines)
- harness/task-system/tests/test_wizard.js (+27 -28, 226 lines)
- harness/task-system/tests/test_wizard_existing.js (+4 -4, 219 lines)
- harness/tools/install-options.cjs (+13 -3, 149 lines)
- harness/tools/install.cjs (+5 -7, 225 lines)
- harness/tools/skill-groups.cjs (+1 -3, 33 lines)
- harness/tools/skill-visibility.cjs (+17 -24, 42 lines)
- harness/tools/wizard-answers.cjs (+8 -2, 86 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js in a clean worktree of HEAD plus this diff -> 531 tests, 528 pass, 2 skipped, 1 fail (smoke queue context budget, fails on HEAD too); node tools/validate.cjs -> pass, 21 checks; fresh claude -p session in the isolated profile -> experiment-queue the only harness skill, 95 slash commands (was 299)`
- cost: 15 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_profile.js::install lists installed skills by name, hides commands, keeps the queue skill, stock names and the owner\, harness/task-system/tests/test_install_skill_visibility.js::fresh install enables every installed harness skill in the native Codex config and keeps custom settings, harness/task-system/tests/test_install_skill_visibility.js::installed and left-out skills and commands map to Claude overrides and the Codex listing, harness/task-system/tests/test_wizard.js::all defaults install only the locked skills and first screens read as steps, harness/task-system/tests/test_wizard.js::Only what the harness needs keeps only the locked skills, harness/task-system/tests/test_wizard.js::the Coding set leaves out writing, media, business, healthcare and research
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.47)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 747 words
- repo structure, begin → now: code files 562 → 560; lines 77,065 → 74,666; median length 96; 90th percentile length 275 → 269; over 400 lines 31 → 29; over 800 lines 4 → 2; deepest folder level 6; lines in repeated 6-line blocks 7,733 → 7,683; internal imports 933 → 932; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (63 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Your saved wizard answers still say 'everything', so the next wizard run starts there; pick a starting set. A plain install.cjs with no --skills still installs every skill. commands/plan.md shows as a whole-file diff because its stored copy has mixed line endings. Nothing committed.
