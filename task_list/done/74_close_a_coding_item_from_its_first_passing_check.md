---
id: "74"
title: Close a coding item from its first passing check
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
item: first-pass
files:
  - harness/task-system/verified-check.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_verified_check.js
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - follow-up/fyld-queue/first-pass.json
  - harness/task-system/queue.js
created: 2026-11-29
---
# Close a coding item from its first passing check

## Goal

The frozen candidate repeated three green suites on unchanged files. Let a claimed coding item capture one real check against its declared inputs. Refuse stale evidence after a source or test edit. Expect one passing invocation, a hash and a reproducible command for its reader.

## Plan

1. Run real queue CLI checks for red, green and edited inputs. 2. Confirm that a failed or stale check leaves the task open. 3. Verify the committed result releases its dependent.

## Files

- follow-up/fyld-queue/first-pass.json (+45 -0, 45 lines)
- harness/core/AGENTS.md (+1 -3, 62 lines)
- harness/skills/experiment-queue/SKILL.md (+1 -1, 66 lines)
- harness/task-system/lean.js (+17 -2, 378 lines)
- harness/task-system/queue.js (+15 -6, 757 lines)
- harness/task-system/tests/test_verified_check.js (+114 -0, 114 lines)
- harness/task-system/verified-check.js (+112 -0, 112 lines)

## Checked

- `node --test task-system/tests/test_verified_check.js -> 6 passed. Claim, integrity and lean flow suites -> 64 passed. node harness/tools/validate.cjs -> exit 0`
- verdict: adopted; result follow-up/fyld-queue/first-pass.json sha256 6736a798c679; row in task_list/results.jsonl. Commit follow-up/fyld-queue/first-pass.json with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_verified_check.js::finish help gives the first-pass command without opening a board, harness/task-system/tests/test_verified_check.js::one passing execution closes the repaired item and its committed evidence releases the reader, harness/task-system/tests/test_verified_check.js::a peer edit after the successful process exits invalidates the observed input, harness/task-system/tests/test_verified_check.js::a check that changes a claimed input or runs after cancellation cannot close an item, harness/task-system/tests/test_verified_check.js::interrupted publication recovers the original output without a second execution, harness/task-system/tests/test_verified_check.js::an ignored verified receipt still needs a commit before handoff
- new duplicate blocks: 0
- complexity share (functions over 10): 0.48 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 227 words
- repo structure, begin → now: code files 347 → 349; lines 49,179 → 49,429; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,709; internal imports 373 → 383; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

All source, test and configuration inputs that affect a check must be declared.
