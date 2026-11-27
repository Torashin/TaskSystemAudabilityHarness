---
id: endurance
title: Compare native goals over compaction, restart and handover
status: proposed
rank: 5
waits_on: ownership:result,context:result
adopt_if: 
proposed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
changed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
---
# Compare native goals over compaction, restart and handover

## Goal

Determine whether native Claude goals and on-demand state keep a real long session correct and cheaper.

## Plan

Run the matched goal-only, injection-off, injection-on, deployed queue and pure ECC controls in PLAN.md. Exercise both holds, owner steering and fresh takeover, then run qualifying finalists on a real multi-hour backlog. Save endurance.json.
