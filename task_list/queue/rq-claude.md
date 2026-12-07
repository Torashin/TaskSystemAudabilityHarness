---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 77
id: rq-claude
title: Claude Code queue run on the repaired candidate
status: done
rank: 2
waits_on: 
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Claude Code queue run on the repaired candidate

## Goal

Show that a Claude Code worker on Haiku 5.5 runs a queue on the repaired harness without being given the commands.

## Plan

1. Install tree 1cd52de into a scratch Claude home. 2. Run the queue fixture with Haiku 5.5, small and serial, on the repaired tree and on deployed. 3. Check claim, committed result, ledger row and release of the dependent item. 4. Save the receipts in kept-data.
