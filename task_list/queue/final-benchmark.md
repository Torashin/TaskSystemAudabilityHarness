---
verdict: inconclusive
session: 01a24183-81e0-73b3-aa81-d73972987ce3
task: 106
id: final-benchmark
title: Make the final deployment decision on two benchmarks
status: done
rank: 10
waits_on: overnight-report:result
adopt_if: The candidate passes the official coding checkpoint and the required queue controls, preserves deployed quality, and supports the token-efficiency claim on complete matched receipts. Missing critical evidence keeps deployment on hold.
changed_by: 01a24183-81e0-73b3-aa81-d73972987ce3
---
# Make the final deployment decision on two benchmarks

## Goal

Compare the nominated candidate with deployed Fyld on normal coding and live queue orchestration as the final test before a deployment decision.

## Plan

1. Read the committed morning report and confirm the nominated commit matches it. Finish the required release checks on that revision first. Pin both profiles, model, effort, inputs, graders, repeat order, available time and spend. 2. Run SlopCodeBench dag_execution checkpoint 1 as an ordinary coding request in clean checkouts. Replay the 33 official checks independently. 3. Run the existing 12-control owner-steered research queue on both profiles. Observe holds, reordering, cancellation, restart and dependency edges as work starts. Reproduce committed, cited results from a fresh checkout. 4. Record both grades, raw tokens per accepted job, dollars, time, code quality and reader handover. Use the final benchmark rules in PLAN.md. Give a deploy, hold or reject recommendation for that exact commit.

## Owner directions

- 2026-12-05T12:41:06.290Z, owner: "Run full tests and decide deployment readiness for both queuing systems and normal coding. Test the pinned candidate 374a2328d1d868c234f0b0db2bb6a286cb5b7f6e.". Changed: Rank final-benchmark at 10 and remove wait owner: nominate the exact candidate commit for final benchmarking
