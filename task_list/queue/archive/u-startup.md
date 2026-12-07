---
skipped_because: Replaced by the u2- items amended after the second review (task 84, PLAN.md).
id: u-startup
title: Startup size of the unified candidate for each assistant
status: skipped
rank: 9
waits_on: u-parity:adopted,u-guidance:adopted
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Startup size of the unified candidate for each assistant

## Goal

Record instruction bytes and listed skills per assistant for the unified candidate, the queue-only tree f7cc183 and deployed, before any paid run (PLAN.md Step 2).

## Plan

1. Install each setup into a scratch home. 2. Count instruction bytes and list enabled non-system skills through each assistant (Codex app server skills/list; Claude Code settings and skillOverrides). 3. Save a kept-data JSON with a manifest line. 4. Commit.
