---
id: context
title: Supply only the state a long-running worker needs
status: proposed
rank: 4
waits_on: profile:result
adopt_if: 
proposed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
changed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
---
# Supply only the state a long-running worker needs

## Goal

Deliver a bounded summary on recovery and only changed facts while work is running.

## Plan

Reuse the existing session-start note and per-reader status code in an isolated candidate. Test first read, unchanged reads, owner changes, failed delivery, compaction, resume and a fresh worker. Save bytes and receipts in context.json.
