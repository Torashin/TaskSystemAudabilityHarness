---
id: "103"
title: Freeze four profiles and verify overnight readiness
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: overnight-freeze
files:
  - kept-data/2026-12-04-freeze.json
  - kept-data/2026-12-04-read1.json
  - kept-data/MANIFEST.md
  - follow-up/overnight-2026-12-04/stage.cjs
  - follow-up/overnight-2026-12-04/inspect.cjs
  - follow-up/overnight-2026-12-04/read1.cjs
  - kept-data/2026-12-04-first-preflight.json
  - kept-data/.gitattributes
created: 2026-12-04
---
# Freeze four profiles and verify overnight readiness

## Goal

Leave a launch sheet for stock Codex, deployed Fyld, Superpowers 7.0.2 and the pinned candidate in a separate December study.

## Plan

1. Read the inventory and patch result. Record the four effective pins, shared GPT model, effort, permissions, prompt, fixture, independent graders and exact invocation per block in the dated study. Preserve the November ledger and carry its spend forward. 2. Stage the existing audit runner and the two-card READ1 fixture in the disposable study. Check the expected timestamps and caller against the fixture before exposing it to workers. 3. Confirm approval of each exact Fyld hook set, independent profiles, the stock reader and the scoped write probe. Use the existing runner's --check <arm> on the isolated study. Carry forward the first test's UTC deadline or start it now. Budget 12 minutes total for preflight and focused regressions including patch checks. If blocked, record the specific prerequisite and continue to the morning handover.

## Files

- follow-up/overnight-2026-12-04/inspect.cjs (+32 -0, 32 lines)
- follow-up/overnight-2026-12-04/read1.cjs (+32 -0, 32 lines)
- follow-up/overnight-2026-12-04/stage.cjs (+92 -0, 92 lines)
- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/.gitattributes (+2 -0, 2 lines)
- kept-data/2026-12-04-first-preflight.json (+80 -0, 80 lines)
- kept-data/2026-12-04-freeze.json (+199 -0, 199 lines)
- kept-data/2026-12-04-read1.json (+46 -0, 46 lines)
- kept-data/MANIFEST.md (+3 -0, 9 lines)

## Checked

- `four native --check commands -> stock and Superpowers passed at zero turns; both Fyld inventories matched and all eight hooks returned modified; paired READ1 fixture passed offline`
- verdict: inconclusive; result kept-data/2026-12-04-freeze.json sha256 995f00f42b3c; row in task_list/results.jsonl. Commit kept-data/2026-12-04-freeze.json with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 315 words
- repo structure, last commit → now: code files 394 → 397; lines 55,115 → 55,271; median length 94 → 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 508 → 509; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Review the exact deployed and candidate dispatchers in the disposable native /hooks UI. Repeat readiness on those bindings before any paid comparison.
