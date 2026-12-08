---
id: "99"
title: Queue handoff from a plain request on both models
status: in_progress
session: 01a2510a-cc47-7171-98a7-9410684bbe60
item: u2-handoff
files:
  - follow-up/unification/queue-results.cjs
  - follow-up/unification/tests/queue-results.test.cjs
  - kept-data/2026-12-08-unified-handoff.json
  - kept-data/MANIFEST.md
  - kept-data/unified-0c9b07ef38d8-receipts/handoff-*.receipt.json
created: 2026-12-08
---
# Queue handoff from a plain request on both models

## Goal

Apply the PLAN.md Step 3 handoff rule, which requires the result file committed, on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Claude Code: 3 candidate runs. Baseline: deployed's saved 3 regraded with the commit rule, 2 of 3 (kept-data/2026-12-07-release-claude.json). 3. Codex: 3 candidate and 3 deployed runs on the ported fixture, alternating. 4. Grade with the commit rule. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
