---
id: "72"
title: Repair FYLD queue handoffs and candidate profile guidance
status: done
session: 01a24c85-4f1e-7cc3-bc19-e06d46f2b47e
files:
  - harness/task-system/commit-ledger.js
  - harness/task-system/finish-commit.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/lean-board.js
  - harness/task-system/queue-claim.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/core/CODEX-LEAN.md
  - harness/core/codex-queue/SKILL.md
  - harness/tools/install-codex-lean.cjs
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_owner_controls.js
  - harness/task-system/tests/test_fyld_handoffs.js
  - harness/README.md
  - FINDINGS.md
  - harness/task-system/queue-waits.js
  - harness/tools/dispatch.cjs
  - harness/task-system/session-identity.js
  - harness/task-system/board-context.js
  - follow-up/fyld-queue/four-way/research-controller.patch
  - follow-up/fyld-queue/four-way/protocol.md
  - archives/2026-12-06-candidate-retest.zip
  - archives/MANIFEST.md
  - README.md
  - kept-data/2026-12-06-candidate-retest.zip
  - kept-data/MANIFEST.md
created: 2026-12-06
---
# Repair FYLD queue handoffs and candidate profile guidance

## Goal

Close verified work with ignored evidence, keep the steering chat out of worker hooks and make the queue instructions usable.

## Plan

1. Add regression cases for the reproduced failures. 2. Repair the queue and profile and check existing contracts. 3. Run the full tagged suite, installation checks and independent probes.

## Files

- FINDINGS.md (+76 -0, 951 lines)
- README.md (+1 -0, 554 lines)
- follow-up/fyld-queue/four-way/protocol.md (+8 -0, 35 lines)
- follow-up/fyld-queue/four-way/research-controller.patch (+162 -0, 162 lines)
- kept-data/2026-12-06-candidate-retest.zip (+0 -0, 0 lines)
- kept-data/MANIFEST.md (+7 -0, 7 lines)

## Checked

- `node --test (task-system and hook suites) -> 429/429 on 374a232, 434/434 on f010290. node tools/validate.cjs -> 23/23. Both original probes and two cross-version recoveries passed. Three Claude Code handoffs committed and released the dependent. Research controller tests -> 32/32. Scripted real-board trial -> 12/12 and 5/5 committed citations. Nine live Codex runs plus independent mutation grades are in kept-data/2026-12-06-candidate-retest.zip, SHA-256 verified.`
- cost: 127 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 1538 words: same-opening "the"
- repo structure, last commit → now: code files 370; lines 51,882; median length 92; 90th percentile length 282; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,738; internal imports 444; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Use the queue-only Codex profile for an opt-in ordinary-coding pilot. Full replacement still needs model-driven research queue qualification and public coding repeats on the repair. This branch now retains inputs in kept-data/, named in README.md.
