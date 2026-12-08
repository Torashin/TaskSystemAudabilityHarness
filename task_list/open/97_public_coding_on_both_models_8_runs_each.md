---
id: "97"
title: Public coding on both models, 8 runs each
status: in_progress
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-public
files:
  - follow-up/unification/public-results.cjs
  - follow-up/unification/tests/public-results.test.cjs
  - kept-data/2026-12-08-unified-public.json
  - kept-data/MANIFEST.md
  - kept-data/unified-0c9b07ef38d8-receipts/public-*.receipt.json
created: 2026-12-08
---
# Public coding on both models, 8 runs each

## Goal

Apply the PLAN.md Step 3 public coding rule on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 8 candidate runs of dag_execution checkpoint 1 (GPT-6-luna high, 720 s). Baseline: deployed's saved 8, 121 of 264 (kept-data/2026-12-07-release-coding.json and kept-data/2026-12-07-release-coding-follow-up.json). 3. Claude Code: 8 candidate and 8 deployed runs on Haiku 5.5, alternating which goes first. 4. Grade every submission with the official grader in WSL and run the probe on it. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
