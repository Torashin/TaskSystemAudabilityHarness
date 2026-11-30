# Queue session

<!-- task.js plan: start -->
## Project goal

Benchmark stock GPT, deployed Fyld, Superpowers and the candidate, then leave one merge-ready candidate, dev and main.

## Session target

Hold for owner review on Tuesday, 1 December. Three stock trials are graded. After release, finish the forward order with deployed Fyld, Superpowers and candidate. Reverse with candidate, Superpowers, deployed Fyld and stock. Each setup runs ordinary coding, audited coding and research. GPT only, $3.40 cumulative ceiling. [Read the permissions, budget and testing plan](../follow-up/fyld-queue/four-way/plan-2026-12-01.md).

## Done looks like

Keep a documented, tested candidate for daily coding and queued work. Publish per-setup token, code style, writing style and audit evidence, and preserve the old branch tips.
<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 2 taken, 0 waiting, 2 done. So far: 2 items, 62 min, token usage unmeasured.

## Now

- four-trials Run the four-way GPT comparison (task 98)
- four-release Document the before and after and consolidate branches (task 100)

## Done, newest first

- **four-product Build and verify the merge candidate**: measured (2026-11-30 21:54, task 99, 51 min). Pinned the lean harness at 5a65d69. The product-only merge preview on dev has the same harness tree. All 424 cases passed. Results: follow-up/fyld-queue/four-way/product.json.
- **four-clean Remove verified redundant study data**: measured (2026-11-30 21:12, task 97, 11 min). Recovered 75.73 GB across 49 old rehearsal directories and one archived smoke log. Results: follow-up/fyld-queue/four-way/cleanup.json.

## Next

- nothing ready

## Waiting on you

- Queue paused: Save the plan for 1 December. Hold all benchmark launches while I review what I am authorising. Wait for my explicit go..

## Waiting on other items

- nothing

## Standing rules

- Pin the harness commit and the Superpowers revision in every trial.
- Run new trials on GPT only, one at a time. Within each comparison use the same model, effort, fixture and grader. Keep earlier Haiku receipts in their own block.
- Change one thing at a time. Price a feature from a matched change and label shared request costs as shared.
- Use saved receipts first. Spend live calls only on a comparison that could change the decision.
- Incremental code tests finish inside one minute. Live benchmarks get enough time to finish.
- Report requests, cache reads, total raw tokens, estimated dollars, elapsed time and completed turns. Mark an incomplete meter as a lower bound.
- Score the common outcome for every setup. List extra audit benefit apart from it.
- The exploration dial stays parked.
- The four-way GPT campaign has a $3.40 cumulative ceiling and a $0.01 launch reserve. Carry forward the earlier $1.7498506078 estimate, count interrupted and incomplete runs, and use the benchmark's fixed rates.
- Repeat each deciding comparison in the reverse order before recommending.

## History

25 archived items. 24 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Four-way GPT benchmark

Three of 24 trials are graded. Stock coding passed 75/75 and caught 13/13 in both workloads. The audited worker committed all three jobs but used job-relative test commands, giving 0/3 replayable proofs. Stock research passed 4/12 controls and reproduced seven results, with zero committed. Fresh cost is 0.08212 dollars and cumulative cost is 1.83198 dollars. The next run is deployed ordinary, repeat 1. Native trust in the disposable profile is pending for deployed and candidate. Both checks made zero model turns. The candidate harness passed all 424 distinct tests.

