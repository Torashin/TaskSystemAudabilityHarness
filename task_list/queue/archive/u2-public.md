---
verdict: inconclusive
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 97
id: u2-public
title: Public coding on both models, 8 runs each
status: done
rank: 12
waits_on: u2-pin:result
adopt_if: 
changed_by: 01a2510a-cc47-7171-98a7-9410684bbe60
---
# Public coding on both models, 8 runs each

## Goal

Apply the PLAN.md Step 3 public coding rule on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 8 candidate runs of dag_execution checkpoint 1 (GPT-6-luna high, 720 s). Baseline: deployed's saved 8, 121 of 264 (kept-data/2026-12-07-release-coding.json and kept-data/2026-12-07-release-coding-follow-up.json). 3. Claude Code: 8 candidate and 8 deployed runs on Haiku 5.5, alternating which goes first. 4. Grade every submission with the official grader in WSL and run the probe on it. 5. Save a kept-data JSON with raw tokens and a manifest line. 6. Commit.

## Owner directions

- 2026-12-07T21:30:45.991Z, owner: "Use subscription methods and small Luna and Haiku models for testing. Begin the orchestrator and complete the work.". Changed: Rank u2-public at 12 and remove wait owner: budget cap for the Step 3 paid runs
