---
verdict: measured
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
task: 55
id: context
title: Supply only the state a long-running worker needs
status: done
rank: 4
waits_on: profile:result
adopt_if: 
proposed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
changed_by: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
---
# Supply only the state a long-running worker needs

## Goal

Deliver a bounded summary on recovery and only changed facts while work is running.

## Plan

Reuse the existing session-start note and per-reader status code in an isolated candidate. Test first read, unchanged reads, owner changes, failed delivery, compaction, resume and a fresh worker. Save bytes and receipts in context.json.
