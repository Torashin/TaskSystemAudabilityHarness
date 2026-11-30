---
verdict: adopted
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 88
id: close-once
title: Close on the first passing check
status: done
rank: 3
waits_on: 
adopt_if: One green check on the final source, a committed hashed receipt, and fewer requests after the edit than the claim arm.
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Close on the first passing check

## Goal

The frozen worker wrote evidence and repeated a green check on every job. Tell the worker to run its first check through finish --run, which already exists. Expect one green check per job and no separate evidence request.

## Plan

1. Add only the finish --run line to the claim arm's assignment. 2. node follow-up/fyld-queue/decision.cjs --run close-once. 3. Count green checks on the final source and requests after the edit.
