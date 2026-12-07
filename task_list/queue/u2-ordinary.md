---
id: u2-ordinary
title: Ordinary coding on both models, both fixtures
status: queued
rank: 11
waits_on: u2-pin:result,owner: budget cap for the Step 3 paid runs
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Ordinary coding on both models, both fixtures

## Goal

Apply the PLAN.md Step 3 ordinary-coding rule on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex, GPT-6-luna high: 3 candidate runs on the 75-check fixture; 3 candidate and 3 deployed runs on median(), alternating. 3. Claude Code, Haiku 5.5 high: 3 candidate runs on median(); 3 candidate and 3 deployed runs on the 75-check fixture, alternating. 4. Grade against deployed on the same model and fixture; saved baselines are kept-data/2026-12-07-release-ordinary.json (Codex, 75-check) and kept-data/2026-12-07-release-claude-coding.json (Claude Code, median()). 5. Save a kept-data JSON with raw tokens per role and a manifest line. 6. Commit.
