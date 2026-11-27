---
id: ownership
title: Separate record closure from queue membership
status: proposed
rank: 3
waits_on: profile:result
adopt_if: 
proposed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
changed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
---
# Separate record closure from queue membership

## Goal

Make closing a record, taking over a queue and leaving a queue distinct actions.

## Plan

Replay the eight saved close cases. Test close on a paused board, explicit takeover and explicit departure while a peer is working. Check the two target records, question, membership, ledger and peer claim. Save ownership.json.
