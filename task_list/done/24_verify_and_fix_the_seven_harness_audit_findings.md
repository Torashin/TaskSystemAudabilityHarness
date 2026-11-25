---
id: "24"
title: Verify and fix the seven harness audit findings
status: done
session: d98e8810-9947-4977-988c-73b91e902c47
files:
  - harness/tools/install.cjs
  - harness/tools/uninstall.cjs
  - harness/tools/render.cjs
  - harness/tools/validate.cjs
  - harness/task-system/locate.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/task-gate.js
  - harness/checks/*.cjs
  - harness/task-system/tests/*.js
  - harness/scripts/hooks/tests/*.js
  - harness/core/policy.json
  - harness/commands/harness-audit.md
  - harness/skills/source-command-harness-audit/SKILL.md
  - harness/README.md
  - FINDINGS.md
  - harness/task-system/report.js
created: 2026-11-24
---
# Verify and fix the seven harness audit findings

## Goal

Reproduce each of the 7 audit findings from task 23, fix the confirmed ones in a worktree so nothing goes live mid-run, and test each fix.

## Plan

1. Reproduce findings 1-6 with one scratch script; check 7 by reading. 2. Fix: install record names the backup to restore; board lookup only at the repository top; begin saves a baseline that finish compares with; duplicate check counts copies across the tree before and after; working files from git ls-files with a scanner fallback that knows [..] classes; notes from the installed home; drop the dead audit command and the unused docs snapshot hook. 3. One test per fix, full harness suite, re-run the repro script.

## Files

- FINDINGS.md (+16 -0, 796 lines)
- README.md (+3 -3, 208 lines)
- harness/README.md (+23 -6, 470 lines)
- harness/agents/harness-optimizer.md (+1 -1, 35 lines)
- harness/checks/baseline.cjs (+56 -0, 56 lines)
- harness/checks/duplicates.cjs (+33 -13, 60 lines)
- harness/checks/gitread.cjs (+24 -8, 216 lines)
- harness/checks/run.cjs (+28 -23, 109 lines)
- harness/checks/structure.cjs (+2 -2, 149 lines)
- harness/commands/harness-audit.md (+0 -73, 0 lines)
- harness/core/policy.json (+0 -10, 50 lines)
- harness/scripts/hooks/task-gate.js (+16 -8, 201 lines)
- harness/skills/continuous-agent-loop/SKILL.md (+0 -1, 44 lines)
- harness/skills/source-command-harness-audit/SKILL.md (+0 -78, 0 lines)
- harness/task-system/lean.js (+24 -10, 259 lines)
- harness/task-system/locate.js (+6 -4, 39 lines)
- harness/task-system/report.js (+1 -1, 182 lines)
- harness/task-system/tests/test_board_scope.js (+2 -2, 83 lines)
- harness/task-system/tests/test_instruction_load.js (+2 -4, 60 lines)
- harness/task-system/tests/test_lean_checks.js (+25 -3, 119 lines)
- harness/task-system/tests/test_lean_flow.js (+78 -1, 344 lines)
- harness/task-system/tests/test_lean_hooks.js (+45 -0, 144 lines)
- harness/task-system/tests/test_lean_nospawn.js (+14 -4, 135 lines)
- harness/task-system/tests/test_lean_owner.js (+2 -1, 205 lines)
- harness/task-system/tests/test_report.js (+3 -1, 89 lines)
- harness/task-system/tests/test_uninstall.js (+67 -0, 132 lines)
- harness/tools/install.cjs (+10 -6, 129 lines)
- harness/tools/render.cjs (+16 -10, 86 lines)
- harness/tools/uninstall.cjs (+17 -8, 49 lines)
- harness/tools/validate.cjs (+2 -2, 193 lines)

## Checked

- `cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 254 tests, 252 pass, 0 fail, 2 skipped (need tagged history); scratchpad repro.cjs -> findings 1-6 reproduced on task 23's code, none after; the 8 new tests -> all fail on task 23's code; node tools/validate.cjs -> pass, 21 checks`
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was 0.28)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 612 words
- repo structure, last commit → now: code files 272 → 273; lines 40,900 → 41,262; median length 94; 90th percentile length 309 → 313; over 400 lines 22; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,677; internal imports 252 → 256; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (51 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Commit branch audit-fixes (worktree C:/Users/james/Documents/TaskSystemAudabilityHarness.worktrees/audit-fixes) and merge it into harness-portable-measurable when the FYLD lanes are idle; first clear the main checkout's uncommitted task 23 copies, which this branch holds. Merging queue-runner afterwards conflicts in checks/duplicates.cjs, checks/run.cjs, task-system/lean.js and tests/test_lean_checks.js: keep this branch's duplicates.cjs, which extends queue-runner's count to the whole tree. Records 23 and 24 may clash with numbers on other branches (board-ignored has a 23). /claw and /skill-health call scripts that are not bundled. This record's Files list includes task 23's changes, because this task began before the begin baseline existed.
