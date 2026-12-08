---
id: "98"
title: Research-queue owner controls on both models
status: in_progress
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-queue
files:
  - follow-up/unification/queue-results.cjs
  - follow-up/unification/tests/queue-results.test.cjs
  - kept-data/2026-12-08-unified-queue.json
  - kept-data/MANIFEST.md
  - kept-data/unified-0c9b07ef38d8-receipts/research-*.receipt.json
created: 2026-12-08
---
# Research-queue owner controls on both models

## Goal

Apply the five PLAN.md Step 3 research-queue rules on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 3 candidate runs on the frozen 5 December controller. Baseline: deployed's saved 3 (kept-data/2026-12-06-release-queue.json). 3. Claude Code: 3 candidate and 3 deployed runs on the ported controller, alternating. 4. Grade the five rules separately; count unreached controls as failed and report them. 5. Save a kept-data JSON with raw tokens, marking lower bounds, and a manifest line. 6. Commit.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
