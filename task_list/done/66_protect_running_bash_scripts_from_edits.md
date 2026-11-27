---
id: "66"
title: Protect running Bash scripts from edits
status: done
session: 01a21e75-8953-7a71-ba72-e98c285eed57
files:
  - harness/scripts/hooks/task-gate.js
  - harness/task-system/running-script.js
  - harness/task-system/tests/test_running_script_edits.js
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
  - FINDINGS.md
created: 2026-11-27
---
# Protect running Bash scripts from edits

## Goal

Refuse edits to a shell script while a Bash process has it open.

## Plan

1. Reproduce the shifted read and the missing edit guard. 2. Check open script files in the shared write hook. 3. Retest both assistants and update the live bug notes.

## Files

- FINDINGS.md (+4 -0, 875 lines)
- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+13 -0, 91 lines)
- README.md (+175 -287, 251 lines)
- harness/scripts/hooks/task-gate.js (+7 -1, 210 lines)
- harness/task-system/running-script.js (+31 -0, 31 lines)
- harness/task-system/tests/test_running_script_edits.js (+99 -0, 99 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js ../tools/harness-bug-watcher.test.cjs ../tools/deploy-harness-selftest.cjs -> 357 passed. node --test task-system/tests/test_install_version.js in a bundle clone -> 2 passed. node tools/validate.cjs -> 21 passed. Coding and queue smoke context -> 104 and 2,154 bytes.`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_running_script_edits.js::Bash runs an inserted step when a live script is rewritten in place
- new duplicate blocks: 0
- complexity share (functions over 10): 0.21 (was 0.36)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1001 words: same-opening "the"
- repo structure, begin → now: code files 339 → 341; lines 48,286 → 48,422; median length 92; 90th percentile length 293 → 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,696 → 3,703; internal imports 358 → 359; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The fix branch awaits the dev release decision.
