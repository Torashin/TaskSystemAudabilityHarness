# Queue session

<!-- task.js plan: start -->
## Project goal

Choose one setup for everyday coding and one for owner-steered Fyld research, with unchanged Superpowers as the default to beat. Keep the task system's audit trail only where its measured benefit covers its token cost. Owner request, 30 November 2026.

## Session target

Run matched Haiku trials against pinned revisions: candidate harness 69f07ff (harness tree 9543ec6) and Superpowers 7.0.2 at 22f0b46. Test one assignment change at a time, then a Superpowers hybrid on the research queue. Reuse saved receipts where they settle a question.

## Done looks like

SESSION.md names a setup for everyday coding and one for owner-steered research. Each names its measured benefit, its price in requests and raw tokens, and the evidence that would change it. Every setup has a common-outcome score, and audit extras are listed apart.

<!-- task.js plan: end -->

## Queue status

Queue: 1 ready, 3 taken, 0 waiting, 5 done. So far: 5 items, 68 min, 4,278,366 priced tokens.

## Latest changes

- Repeat both deciding comparisons, coding and research, in reverse order, and run each assignment step on the three-job queue as its own arm. The spend stop moves from 1.00 to 1.80 dollars, inside the 1.90 left of the 15-dollar allowance.
- Rank decision at 9 and remove wait coding:result

## Now

- reverse Repeat the deciding comparison in reverse order (task 91)
- grade Grade quality independently for every setup (task 86)
- decision Select daily and long-session defaults (task 92)

## Done, newest first

- **queue-assign Carry the kept assignment changes to the three-job coding queue**: measured (2026-11-30 09:52, task 90, 21 min, 907,044 priced tokens). On the three-job queue the candidate used 1,916,491 raw tokens with no added lines, 1,681,269 with the claim line, 1,456,012 with first-pass close, 1,768,534 with the commit line and 1,264,528 with a fourth line that names the queue-saving commands at the planning step. Superpowers used 1,355,957 in the matched run. The commit line had no failed commit to remove on this workload, so the 312,522 rise from close to commit is run-to-run spread. Results: follow-up/fyld-queue/decision/queue-assign.json.
- **safe-commit Check whether a Windows-safe commit removes the commit retries**: adopted (2026-11-30 09:32, task 89, 9 min, 444,220 priced tokens). The saved traces show two causes of failed commits: a PowerShell here-string with double quotes inside, and a Bash heredoc. One line asking for git commit -q -m with no inner double quotes gave zero failed commits in both runs, against four failed commits across the six runs without it. The arm used 8 and 7 requests and 225,561 and 193,480 raw tokens with the same grades. Results: follow-up/fyld-queue/decision/safe-commit.json.
- **close-once Close on the first passing check**: adopted (2026-11-30 09:32, task 88, 9 min, 444,220 priced tokens). Adding only the finish --run line gave one green check on the final source in both runs, against two in three of the four runs without it. Requests after the last edit fell to 4 and 5 from 6 and 8. Raw tokens were 255,281 and 300,241 against 344,499 and 362,460 for the claim arm. Results: follow-up/fyld-queue/decision/close-once.json.
- **claim Supply the exact scoped claim in the assignment**: adopted (2026-11-30 09:32, task 87, 9 min, 489,534 priced tokens). With the exact begin command in the assignment the worker made 4 and 3 requests before its first edit, against 6 and 7 without it. Raw tokens were 344,499 and 362,460 against 383,468 and 532,696. Grades were equal: 4/4 hidden checks, adopted item, committed hashed receipt. Results: follow-up/fyld-queue/decision/claim.json.
- **coding-pair Compare unchanged Superpowers with the current candidate on the three-job coding queue**: measured (2026-11-30 09:22, task 85, 20 min, 1,993,348 priced tokens). Unchanged Superpowers and the candidate at 69f07ff both passed 75/75, and each reader cited 3/3 jobs at clarity 4. Superpowers used 32 requests and 1,355,957 raw tokens in 483 s. The candidate used 36 requests and 1,916,491 raw tokens in 304 s, and 13 of its 29 worker requests called the task CLI. Results: follow-up/fyld-queue/decision/coding-pair.json.

## Next

1. research Test a Superpowers hybrid on the owner-steered research queue

## Waiting on you

- nothing

## Waiting on other items

- nothing

## Skipped

- endurance Compare native goals over compaction, restart and handover: Outside this run. The owner asked on 30 November 2026 for the everyday-coding and owner-steered research choices only. A multi-hour endurance comparison needs its own go-ahead; propose it again then.

## Standing rules

- Pin the harness commit and the Superpowers revision in every trial.
- Within one comparison use the same model, effort, fixture and grader. Trials run on Haiku 5.5 at high effort, one at a time.
- Change one thing at a time. Price a feature from a matched change and label shared request costs as shared.
- Use saved receipts first. Spend live calls only on a comparison that could change the decision.
- Incremental code tests finish inside one minute. Live benchmarks get enough time to finish.
- Report requests, cache reads, total raw tokens, estimated dollars, elapsed time and completed turns. Mark an incomplete meter as a lower bound.
- Score the common outcome for every setup. List extra audit benefit apart from it.
- The exploration dial stays parked.
- Stop launching when this run's live spend reaches $1.80 of Claude Code's estimate.
- Repeat each deciding comparison in the reverse order before recommending.

## History

15 archived items. 15 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Pins and budget

Every trial uses Claude Code 2.1.332, Haiku 5.5 at high effort and native stage manifest 45a7e9be. The candidate is harness tree 9543ec6 at commit 69f07ff. Superpowers is 7.0.2 at 22f0b46 (archive e043fe85). The earlier phases charged 12.966 of the 15-dollar allowance, and fourteen later one-minute runs added about 0.13 by meter or fitted estimate. This run stops launching at 1.80 dollars, after the owner's 30 November steer. Trials run one at a time. Limits: three-job queue 900 s, short repair 180 s, owner queue 960 s.

### Capability comparison

The [capability comparison](../follow-up/fyld-queue/capability-costs.html) shows outcomes and request-level token use for 29 runs, 12 owner controls and 48 earlier case summaries. On the three-job queue, frozen and Superpowers passed 75/75. Cache reads account for 1,115,120 of the 1,169,227 extra raw tokens. The frozen worker spent 170,658 cache reads on the three claim requests, 206,376 writing the three results and 208,858 on the three requests that repeated passing checks and attempted closure. On the one-minute repair, eight of ten extra revised requests came before the edit. Frozen and revised each committed both handoffs near the 60-second cutoff. Both later direct workers finished. Per-feature savings still need matched trials. [Download the ledger](../follow-up/fyld-queue/capability-costs.json).

### Worker comparison

Both workers completed the same 984-byte coding assignment, passed 4/4 hidden checks and committed hashes of the source and test. Task-only used 525,510 raw tokens, 13 requests and one public pass in 54.1 seconds. Full used 277,890 raw tokens, 10 requests and two public passes in 37.8 seconds. This was one run per entry point. [Receipts and 388 Windows regression checks](../follow-up/fyld-queue/worker-brief.json).

### Claim hint trial

Removed the hint after both workers missed the committed handoff requirement. Both tried the verified command and hit a Windows path refusal. The native-check stage fixed and tested the cause. [Trial and decision rule](../follow-up/fyld-queue/claim-hint.json).

### Benchmark results

All ten one-minute Haiku runs repaired 4/4 hidden cases and ran one passing public check. Stock and Superpowers each finished two turns and committed two handoffs. Both candidates committed two handoffs before the cutoff. Deployed committed none. Raw tokens across two runs were 364,716 for stock and 480,382 for Superpowers. Incomplete meters give lower bounds of 822,501 for deployed, 934,811 for the frozen candidate and 898,096 for the revision tested here. [Five-way results and historical workloads](../follow-up/fyld-queue/comparison.json) · [Regression checks at that revision](../follow-up/fyld-queue/regression.json).

### Action plan

1. **Preserve owner control.** Deployed passed 8 of 12 live controls. Carry forward pause, reorder and restart, and deliver each new instruction once per worker. Expect idle workers to receive no repeated context.
2. **Keep useful finish checks.** All four reviewed runs hit the duplicate-test gate. Record both file ranges for test-only copies, keep production copies blocking, and pass Python a regular input file. Expect fewer retries and a scorer that can finish offline.
3. **Close coding items on one passing check.** The frozen candidate repeated three passing suites on unchanged code. Let `finish --run` bind the command, output and claimed files to the result. Expect one green check to suffice and edits to invalidate it.
4. **Route research through ordinary items.** Give each model or lane its own claim and provide a compact brief on request. A merge item waits for its prerequisites. Expect a small worker to need only its assignment, owner instructions and evidence requirements.
5. **Measure five setups on the same repair.** The historical runs varied in cost. Reverse the run order, grade saved checkouts and report incomplete meters separately. Expect to distinguish a correct repair from a completed, citable handoff.
6. **Trial a one-line claim hint.** The revised workers used the manual finish. Show the verified command when claiming code. Keep the hint only if both workers commit a handoff and at least one supplies input hashes.
7. **Verify evidence in the real Windows worker.** Two live runs could read their source but failed to verify it. Correct path resolution and repeat a red check, a green check and a commit. Expect correct file hashes and release only after commit.
8. **Show which costs were measured.** The page displayed absent token meters as zero. Report coverage on new and previously cached boards. Expect owners to see the denominator behind every partial total.
9. **Compare a full worker with a task-only worker.** Give each the same compact assignment and standalone task command. Expect the smaller startup to save context. Measure raw tokens, repeated checks and committed proof independently.
10. **Finish board updates inside the Linux sandbox.** A two-name Git lookup hung on piped input and returned the right ignored name from a regular file. Ask Git which records it can publish. Disconnect unused stdin for Git and the verified check. Expect task commands to exit, ignored titles to stay private and a green check to release its reader after commit.

Exploration levels and autonomous probes are parked for a later decision.

The three worktrees supplied the installed harness, the [four-setup diagnostic](../private/claude-day-benchmark/follow-up/study-009/GPT-6-diagnostic.md), the [independent review](../private/claude-day-benchmark/follow-up/study-009/Claude-Fable-5.2-review.md), the [routing proposal](../private/claude-day-benchmark/experiments/exploration-and-model-routing/PROPOSAL.md) and the [Linux pilot](../private/harness-fixes/follow-up/study-008-scbench/README.md).

