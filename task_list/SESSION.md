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

Queue: 0 ready, 2 taken, 0 waiting, 7 done. So far: 7 items, 826 min, token usage unmeasured.

## Latest changes

- Run away-time work quietly. Record missing approvals, continue eligible trials and put outstanding decisions in the handover. Native review is a manual foreground action.
- Queued december-resume
- Rank final-benchmark at 10 and remove wait owner: nominate the exact candidate commit for final benchmarking
- Rank final-live-pair at 11 and remove wait owner: disposable hook review completed for both Fyld profiles

## Now

- four-trials Run the four-way GPT comparison (task 98)
- four-release Document the before and after and consolidate branches (task 100)

## Done, newest first

- **final-live-pair Run the two live deployment benchmarks**: measured (2026-12-05 23:45, task 110, 127 min). Hold 374a232. It used 8.9% more ordinary coding tokens for the same 75 passing checks. It passed 16 then 19 of 33 public coding checks against 12 then 9 for deployed Fyld. It passed 6 then 5 of 12 queue controls against 5 then 4. Interrupted queue meters give lower bounds. Results: kept-data/2026-12-05-fyld-luna-results.json.
- **final-benchmark Make the final deployment decision on two benchmarks**: inconclusive (2026-12-05 12:52, task 106, 12 min). Hold deployment of 374a232. Both release suites passed. The candidate fixed premature queue release in the matched FYLD H13 test. Both native profiles reported four modified hooks, so neither submitted ordinary coding or live queue work. Results: kept-data/2026-12-05-final-qualification.json.
- **december-resume Repair the runner and resume eligible December trials**: measured (2026-12-05 09:39, task 105, 670 min). The stock trial exposed a missing command host. The repaired study uses a pinned complete runtime. Unattended work records unavailable approvals and leaves manual review for an attended terminal. Results: kept-data/2026-12-04-resume.json.
- **overnight-report Write the morning comparison and FYLD issue list**: measured (2026-12-04 22:25, task 104, 1 min). Hold deployment. Candidate 374a232 passed nine focused checks and loads 5774 fewer instruction bytes. No matched paid trial ran, so token savings and quality parity remain unmeasured. Results: kept-data/2026-12-04-overnight.md.
- **overnight-freeze Freeze four profiles and verify overnight readiness**: inconclusive (2026-12-04 22:23, task 103, 9 min). Four profiles and the paired recording fixture were staged. The 12-minute preflight ended before native review of the two Fyld hook sets. The comparison cannot launch on this window. Results: kept-data/2026-12-04-freeze.json.
- **candidate-patches Prepare the smallest candidate patches and focused checks**: adopted (2026-12-04 22:14, task 102, 5 min). Candidate 374a232 verifies a published Windows result and its citation. It carries the kept-data rule, checks experiment inputs first and gives the working steer command. Results: kept-data/2026-12-04-candidate.json.
- **candidate-inputs Inventory the deployed behavior and candidate inputs**: measured (2026-12-04 22:07, task 101, 2 min). Four profiles inventoried. The 27 FYLD reports and READ1 each have evidence or a specific gap. Results: kept-data/2026-12-04-inventory.md.

## Next

- nothing ready

## Waiting on you

- nothing

## Waiting on other items

- nothing

## Skipped

- overnight-audit Compare audited coding across all four harnesses: December preflight ended with both Fyld hook sets awaiting native review. No audited coding trial launched.
- overnight-read1 Check missing inputs and simple engineering on every harness: The common preflight did not pass. The two-card fixture passed offline; no harness received the cards.
- overnight-reverse Repeat the audited comparison in reverse order if time permits: No eligible first-pass audited comparisons were completed for the reverse block.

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

### GPT Luna comparison

Stock and Superpowers each passed 75/75 ordinary checks and caught 13/13 seeded defects. Stock used 407,110 tokens in 305 seconds. Superpowers used 1,284,060 in 429 seconds. SlopCodeBench scored 17/33 and 18/33. Live queue controls scored 1/12 and 3/12. Neither setup committed a numerical result. The later final-live-pair run measured both Fyld setups with four approved hook hashes each. See kept-data/2026-12-05-luna-comparison.json.

### Coding replay

Both current task CLIs carried the same async cache change through two clean handoffs. Each passed 22 public tests and 29 independent checks. The two earlier SlopCodeBench submissions each reproduced 31/33. Four native hooks still need review in each disposable profile. Results are in kept-data/2026-12-05-coding-replay.json.

### Final qualification

Test 374a232 against deployed manifest 953514c. Allow 120 minutes with USD 1.565034 remaining under the USD 3.40 campaign ceiling. Use GPT-6-luna high and the same permissions, first deployed then candidate, reversed on repeat. Require 33/33 SlopCodeBench, all 12 queue controls, a reproducible cited handover and fewer all-role tokens on accepted work in both orders.

### Overnight clock

First focused regression started 2026-12-04T22:11:19.6672903Z. Hard deadline 2026-12-05T00:11:19.6672903Z.

### Four-way GPT benchmark

The frozen November study is parked at 3/24. Tasks 98 and 100 retain their original claims. The December overnight cards have their own pins, time limits and receipts. New work follows the overnight order in PLAN.md.

