---
id: "28"
title: Queue steering by message: proposals from a parallel session, re-ranking, questions; trial compaction against a fresh worker per item
status: done
session: 6b39dfb9-d76a-41ef-bfb6-041b34c82e89
files:
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_stop_once.js
  - harness/README.md
  - README.md
  - FINDINGS.md
  - docs/study-4.md
  - follow-up/study-004/**
  - follow-up/study-003/e2e/run2.cjs
  - follow-up/study-003/e2e/grade2.cjs
  - harness/skills/experiment-queue/SKILL.md
  - harness/core/AGENTS.md
created: 2026-11-25
---
# Queue steering by message: proposals from a parallel session, re-ranking, questions; trial compaction against a fresh worker per item

## Goal

The owner steers a queue session in plain messages: questions get answered without stalling the queue, a parallel research session proposes items the queue session accepts, re-ranks or rejects; then Haiku trials compare one compacting session with a fresh worker per item on outcome and priced tokens.

## Plan

1. queue.js: add --proposed (status proposed, proposed_by), queue rank <id> <n>, skip a proposal, proposals in next, queue, counts and SESSION.md. 2. lean-stop-gate: in queue mode refuse once while proposals wait. 3. dispatch.cjs: a typed owner message resets a queue-mode stop refusal; tagged machine messages do not. 4. Tests for each. 5. follow-up/study-004: runner, grader, research session, two questions; run single (compaction) and fresh (worker per item, dispatcher compaction) on the heavy world, 2 Haiku runs each, serial. 6. Compare outcome and priced tokens; write docs/study-4.md, README, FINDINGS.

## Files

- README.md (+13 -3, 281 lines)
- follow-up/study-003/e2e/grade2.cjs (+8 -6, 121 lines)
- follow-up/study-003/e2e/run2.cjs (+1 -1, 162 lines)
- follow-up/study-004/README.md (+54 -0, 54 lines)
- follow-up/study-004/e2e/grade4.cjs (+117 -0, 117 lines)
- follow-up/study-004/e2e/run4.cjs (+173 -0, 173 lines)
- follow-up/study-004/e2e/steer.json (+30 -0, 30 lines)
- follow-up/study-004/e2e/summarise4.cjs (+28 -0, 28 lines)
- harness/README.md (+13 -0, 554 lines)
- harness/core/AGENTS.md (+2 -0, 57 lines)
- harness/skills/experiment-queue/SKILL.md (+53 -0, 53 lines)
- harness/task-system/lean.js (+3 -3, 286 lines)
- harness/task-system/queue.js (+47 -13, 320 lines)
- harness/task-system/tests/test_lean_flow.js (+30 -0, 518 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 268 tests, 266 pass, 0 fail, 2 skipped; tools/validate.cjs -> pass; Haiku smokes: skill-borne prompt Stop hook refused 2 early stops, one-off request built no queue; Study 4 trial single-1 -> 18/19 checks`
- cost: 95 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.42 (was 0.38)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1499 words: same-opening "the", bold-labels "5 items"
- repo structure, begin → now: code files 288 → 291; lines 42,759 → 43,143; median length 93 → 94; 90th percentile length 309; over 400 lines 23; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 275 → 282; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

1. Study 4 is exploratory: the rubric changed between single-1 and fresh-1; the question check lets a later reply satisfy both questions; freeze runner and grader, score each answer against its own question, and report dollars (CLI cost) as the main cost, since requests over 100k input tokens are priced higher. 2. Queue integrity (parallel review, to fix next): two sessions can claim the same item (ready check and claim are separate writes); finish --item lets any task close another session's item; an interrupted finish appends the results row before the record is written; finish's commit list sweeps in every dirty board file; queue rank has no role check, so a research session can accept its own proposal; next --brief hides proposals; adopt leaves the item's session with the old owner; a failed item unblocks its dependents. 3. Not yet run: the harness (skill, plain-language start) against goal-only (no harness) comparison; fresh-2 and single-3 still running in the scratchpad. 4. docs/study-4.md and FINDINGS.md not written. 5. Opus replay of FYLD-shaped work with item-boundary resets needs the owner's go.
