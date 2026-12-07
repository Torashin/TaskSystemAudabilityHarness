---
verdict: measured
session: 01a2510a-cc47-7171-98a7-9410684bbe60
task: 95
id: u2-pin
title: Startup size per assistant, and pin the tree for the paid runs
status: done
rank: 10
waits_on: u2-parity:adopted,u2-guidance:adopted,u2-steer:adopted,u2-probe:adopted,u2-ports:adopted
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Startup size per assistant, and pin the tree for the paid runs

## Goal

After every offline change, record startup size per assistant and pin the commit and file hashes every paid run must match (PLAN.md Step 2).

## Plan

1. Check the work tree is clean; record the commit and the harness tree hash. 2. Install the unified candidate, the queue-only tree f7cc183 and deployed into scratch homes for each assistant. 3. Count instruction bytes, enabled non-system skills (Codex app server skills/list; Claude Code settings and skillOverrides) and registered hooks. 4. Record the SHA-256 of PLAN.md and of every driver, grader and the probe. 5. Save one kept-data JSON with a manifest line. 6. Commit.
