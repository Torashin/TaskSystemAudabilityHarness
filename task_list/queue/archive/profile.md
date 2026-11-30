---
verdict: measured
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
task: 52
id: profile
title: Freeze the everyday, stock and pure ECC profiles
status: done
rank: 1
waits_on: 
adopt_if: 
proposed_by: 01a21cf8-482a-7361-8726-4f1dd3e881fe
changed_by: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
---
# Freeze the everyday, stock and pure ECC profiles

## Goal

Reproduce the small startup request and pin three clean comparison profiles.

## Plan

Start the isolated candidate from 3677d38. Verify stock, protected skill names, the 66 local checks and pure ECC v2.2.3 at c05b2d6. Save startup, hook and byte receipts in follow-up/study-007/results/profiles.json.
