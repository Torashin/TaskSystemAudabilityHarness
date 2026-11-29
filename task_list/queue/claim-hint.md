---
verdict: not-adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 78
id: claim-hint
title: Show the first-pass command on a direct coding claim
status: done
rank: 6
waits_on: comparison
adopt_if: 
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Show the first-pass command on a direct coding claim

## Goal

Both live revised workers bypassed the verified check on direct claims. Show the option once when a queue worker claims code.

## Plan

1. Keep ordinary and research-only claims quiet. 2. Run the claim and context regressions. 3. Compare two fresh one-minute workers against the pinned candidate and grade their receipts.
