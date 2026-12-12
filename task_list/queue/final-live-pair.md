---
verdict: measured
session: 01a24183-81e0-73b3-aa81-d73972987ce3
task: 110
id: final-live-pair
title: Run the two live deployment benchmarks
status: done
rank: 11
waits_on: final-benchmark
adopt_if: All 33 coding checks and all 12 critical queue controls pass. Code and handover quality hold. Total tokens per accepted job fall in both orders within the campaign ceiling.
changed_by: 01a24183-81e0-73b3-aa81-d73972987ce3
---
# Run the two live deployment benchmarks

## Goal

Decide whether 374a232 saves tokens on accepted work while preserving normal coding and owner control of the queue.

## Plan

1. Check both native inventories at their actual launch and verify the frozen profiles and remaining budget. Continue quietly if approval is pending. 2. Run the matched SlopCodeBench DAG checkpoint and the 12-control research queue on deployed then candidate. Reverse the order for the repeat. 3. Save official named grades, all-role meters and independently reproduced handovers. Report each workload separately.

## Owner directions

- 2026-12-05T21:38:30.582Z, owner: "Run the deployed and candidate tests unattended. Use the verified hook definitions in the two disposable benchmark setups.". Changed: Rank final-live-pair at 11 and remove wait owner: disposable hook review completed for both Fyld profiles
