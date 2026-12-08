---
id: "96"
title: Ordinary coding on both models, both fixtures
status: done
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-ordinary
files:
  - follow-up/unification/subscription.cjs
  - follow-up/unification/qualification-results.cjs
  - follow-up/unification/tests/subscription.test.cjs
  - kept-data/2026-12-07-unified-ordinary.json
  - kept-data/MANIFEST.md
  - follow-up/unification/tests/subscription-runner.test.cjs
  - follow-up/unification/retain-receipts.cjs
  - follow-up/unification/tests/retain-receipts.test.cjs
  - .gitattributes
  - kept-data/2026-12-08-unified-ordinary.json
  - kept-data/unified-0c9b07ef38d8-receipts/ordinary75-*.receipt.json
  - kept-data/unified-0c9b07ef38d8-receipts/median-*.receipt.json
  - follow-up/unification/record-results.cjs
  - follow-up/unification/tests/record-results.test.cjs
  - follow-up/unification/campaign.cjs
  - follow-up/unification/tests/campaign.test.cjs
  - follow-up/unification/decision.cjs
  - follow-up/unification/tests/decision.test.cjs
created: 2026-12-07
---
# Ordinary coding on both models, both fixtures

## Goal

Apply the PLAN.md Step 3 ordinary-coding rule on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex, GPT-6-luna high: 3 candidate runs on the 75-check fixture; 3 candidate and 3 deployed runs on median(), alternating. 3. Claude Code, Haiku 5.5 high: 3 candidate runs on median(); 3 candidate and 3 deployed runs on the 75-check fixture, alternating. 4. Grade against deployed on the same model and fixture; saved baselines are kept-data/2026-12-07-release-ordinary.json (Codex, 75-check) and kept-data/2026-12-07-release-claude-coding.json (Claude Code, median()). 5. Save a kept-data JSON with raw tokens per role and a manifest line. 6. Commit.

## Files

- follow-up/unification/decision.cjs (+247 -0, 247 lines)
- follow-up/unification/tests/decision.test.cjs (+166 -0, 166 lines)
- kept-data/MANIFEST.md (+2 -0, 65 lines)
- kept-data/unified-0c9b07ef38d8-receipts/ordinary75-claude-deployed-2.receipt.json (+1074 -0, 1074 lines)

## Checked

- `node follow-up/unification/retain-receipts.cjs ordinary -> 7 of 18 receipts retained`
- verdict: failed; result kept-data/unified-0c9b07ef38d8-receipts/ordinary75-codex-candidate-2.receipt.json sha256 ef256df6d0d2; row in task_list/results.jsonl. Commit kept-data/unified-0c9b07ef38d8-receipts/ordinary75-codex-candidate-2.receipt.json with the work: an item that needs this result starts once it is committed
- cost: 690 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/unification/tests/decision.test.cjs::four consistent reports cover ten comparisons, both token scopes and six fresh installs, follow-up/unification/tests/decision.test.cjs::each failed or unsettled rule survives pooling and setup failures stay visible, follow-up/unification/tests/decision.test.cjs::an inconsistent summary, missing earlier ceiling or different pin prevents a decision, follow-up/unification/tests/decision.test.cjs::recovery appends one findings section and preserves earlier writing, follow-up/unification/tests/decision.test.cjs::a committed terminal failure accounts for partial receipts and leaves unmeasured rules unsettled
- new duplicate blocks: 0
- complexity share (functions over 10): 0.79 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 238 words
- repo structure, last commit → now: code files 415 → 417; lines 55,795 → 56,208; median length 90 → 92; 90th percentile length 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,815 → 3,823; internal imports 532 → 548; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The repaired candidate gets a separate comparison.
