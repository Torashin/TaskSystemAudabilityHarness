---
verdict: inconclusive
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 98
id: u2-queue
title: Research-queue owner controls on both models
status: done
rank: 13
waits_on: u2-pin:result
adopt_if: 
changed_by: 01a2510a-cc47-7171-98a7-9410684bbe60
---
# Research-queue owner controls on both models

## Goal

Apply the five PLAN.md Step 3 research-queue rules on each model.

## Plan

1. Check the harness tree and file hashes against u2-pin's kept-data file; stop if one differs. 2. Codex: 3 candidate runs on the frozen 5 December controller. Baseline: deployed's saved 3 (kept-data/2026-12-06-release-queue.json). 3. Claude Code: 3 candidate and 3 deployed runs on the ported controller, alternating. 4. Grade the five rules separately; count unreached controls as failed and report them. 5. Save a kept-data JSON with raw tokens, marking lower bounds, and a manifest line. 6. Commit.

## Owner directions

- 2026-12-07T21:30:46.245Z, owner: "Use subscription methods and small Luna and Haiku models for testing. Begin the orchestrator and complete the work.". Changed: Rank u2-queue at 13 and remove wait owner: budget cap for the Step 3 paid runs
