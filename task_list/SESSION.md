# Queue session

<!-- task.js plan: start -->
## Project goal

Compare stock Codex, deployed Fyld, Superpowers and the lean candidate. Preserve deployed behavior while reducing whole-job tokens, unnecessary layers and unclear handovers.

## Session target

On release, run [1 Inventory](queue/candidate-inputs.md), [2 Small patches](queue/candidate-patches.md), [3 Freeze and preflight](queue/overnight-freeze.md), [4 Audited coding](queue/overnight-audit.md), [5 READ1](queue/overnight-read1.md), [6 Reverse audit if it fits](queue/overnight-reverse.md), and [7 Morning report](queue/overnight-report.md). The four-setup overnight screen targets 110 minutes and ends by 120. After the report and owner nomination, [8 Final benchmark](queue/final-benchmark.md) compares that candidate with deployed Fyld on SlopCodeBench and live queue orchestration. The November campaign stays parked. [Run plan](../PLAN.md).

## Done looks like

The morning report accounts for all 27 FYLD reports plus READ1 and the quality and cost of accepted jobs. If a candidate is selected, the last test gives a deployment decision for that commit with independent coding and orchestration grades, complete token meters and replayable evidence.

<!-- task.js plan: end -->

## Queue status

Queue: 1 ready, 2 taken, 6 waiting, 1 done. So far: 1 item, 2 min, token usage unmeasured.

## Now

- four-trials Run the four-way GPT comparison (task 98)
- four-release Document the before and after and consolidate branches (task 100)

## Done, newest first

- **candidate-inputs Inventory the deployed behavior and candidate inputs**: measured (2026-12-04 22:07, task 101, 2 min). Four profiles inventoried. The 27 FYLD reports and READ1 each have evidence or a specific gap. Results: kept-data/2026-12-04-inventory.md.

## Next

1. overnight-report Write the morning comparison and FYLD issue list

## Waiting on you

- final-benchmark Make the final deployment decision on two benchmarks: nominate the exact candidate commit for final benchmarking

## Waiting on other items

- candidate-patches Prepare the smallest candidate patches and focused checks: waits on candidate-inputs (needs a result: kept-data/2026-12-04-inventory.md is not committed yet)
- overnight-freeze Freeze four profiles and verify overnight readiness: waits on candidate-patches
- overnight-audit Compare audited coding across all four harnesses: waits on overnight-freeze
- overnight-read1 Check missing inputs and simple engineering on every harness: waits on overnight-audit
- overnight-reverse Repeat the audited comparison in reverse order if time permits: waits on overnight-read1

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

27 archived items. 26 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Four-way GPT benchmark

The frozen November study is parked at 3/24. Tasks 98 and 100 retain their original claims. The December overnight cards have their own pins, time limits and receipts. New work follows the overnight order in PLAN.md.

