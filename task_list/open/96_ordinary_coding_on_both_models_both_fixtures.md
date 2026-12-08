---
id: "96"
title: Ordinary coding on both models, both fixtures
status: in_progress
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

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
