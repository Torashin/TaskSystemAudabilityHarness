---
id: "147"
title: Add documents starting set, old-version model notice, unpin stale model names
status: done
session: 9bf6f001-96e5-483f-8aad-8039ac0c16ac
files:
  - harness/.gitignore
  - harness/core/skill-groups.json
  - harness/tools/skill-groups.cjs
  - harness/task-system/tests/test_wizard.js
  - harness/task-system/model-note.js
  - harness/task-system/tests/test_model_note.js
  - harness/skills/night-shift/*
  - harness/commands/santa-loop.md
  - harness/skills/source-command-santa-loop/SKILL.md
  - harness/scripts/orchestrate-codex-worker.sh
  - harness/skills/cost-aware-llm-pipeline/SKILL.md
  - harness/skills/regex-vs-llm-structured-text/SKILL.md
  - harness/rules/performance.md
  - harness/skills/prompt-optimizer/SKILL.md
  - harness/skills/security-scan/SKILL.md
created: 2026-12-22
---
# Add documents starting set, old-version model notice, unpin stale model names

## Goal

Ignore synced-skill trash, add a wizard set, detect an outdated Claude Code, stop pinning old models

## Plan

1. gitignore 2. wizard set 3. model-note module and test 4. replace pins 5. run tests

## Files

- harness/.gitignore (+2 -0, 12 lines)
- harness/commands/santa-loop.md (+4 -4, 175 lines)
- harness/core/skill-groups.json (+6 -0, 351 lines)
- harness/rules/performance.md (+5 -3, 49 lines)
- harness/scripts/orchestrate-codex-worker.sh (+1 -1, 107 lines)
- harness/skills/cost-aware-llm-pipeline/SKILL.md (+5 -8, 180 lines)
- harness/skills/night-shift/SKILL.md (+2 -2, 244 lines)
- harness/skills/night-shift/run.sh (+1 -1, 25 lines)
- harness/skills/prompt-optimizer/SKILL.md (+6 -6, 395 lines)
- harness/skills/regex-vs-llm-structured-text/SKILL.md (+1 -1, 220 lines)
- harness/skills/security-scan/SKILL.md (+1 -1, 165 lines)
- harness/skills/source-command-santa-loop/SKILL.md (+4 -4, 177 lines)
- harness/task-system/model-note.js (+23 -0, 23 lines)
- harness/task-system/tests/test_model_note.js (+25 -0, 25 lines)
- harness/task-system/tests/test_wizard.js (+9 -2, 234 lines)
- harness/tools/skill-groups.cjs (+2 -1, 34 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test test_wizard.js test_model_note.js -> see run output; git check-ignore skills/.trash/x -> matched`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_model_note.js::names the models and the version needed, harness/task-system/tests/test_model_note.js::says nothing without such entries or a readable file, harness/task-system/tests/test_wizard.js::the Documents set installs its skills and the locked one
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 351 words
- repo structure, begin → now: code files 549 → 552; lines 70,180 → 70,413; median length 93 → 92; 90th percentile length 249 → 244; over 400 lines 25; over 800 lines 2; deepest folder level 6; lines in repeated 6-line blocks 3,853; internal imports 936 → 937; import cycles 7; largest harness/scripts/lib/install-lifecycle.js (1,226 lines); fullest folder harness/task-system/tests (64 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

claude-api skill and data-scraper-agent Gemini ids still name old versions; model-note not wired into dispatch.cjs
