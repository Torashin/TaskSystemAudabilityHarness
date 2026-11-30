# Queue session

<!-- task.js plan: start -->
## Project goal

Make the Fyld research queue cheaper to run while preserving owner control and verifiable results. Owner request, 29 November 2026.

## Session target

Test the revised candidate stage by stage in this checkout. Use one live SESSION.md and regression checks of at most 60 seconds.

## Done looks like

Each stage has a command and outcome. The comparison identifies the setup, grade, tokens and limits of every measured run.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 0 waiting, 10 done, 2 proposed. So far: 10 items, 90 min, token usage unmeasured.

## Now

- nothing running

## Done, newest first

- **linux-board Let the research board finish updating in the offline Linux worker**: adopted (2026-11-30 00:16, task 83, 17 min). Ordinary and verified task closure returned in the native Linux worker. The board kept the private title out. Windows and Linux both kept a failed check open and released the reader after the verified commit. All 389 Windows checks and 42 Linux cases passed. Results: follow-up/fyld-queue/linux-board.json.
- **worker-brief Compare a full worker with a task-only worker on the repaired candidate**: measured (2026-11-29 23:59, task 81, 14 min). Both workers passed 4/4 hidden cases and committed input-bound receipts. The full worker used 277,890 raw tokens and ran two green checks. The task-only worker used 525,510 and closed on its first green. Results: follow-up/fyld-queue/worker-brief.json.
- **meter-coverage Show missing token meters on the session page and in reports**: adopted (2026-11-29 23:44, task 80, 3 min). Queue totals now say when token usage is unmeasured. Partial totals give the number of items with a meter, and a measured zero stays zero on the page and in reports. Results: follow-up/fyld-queue/meter-coverage.json.
- **native-check Exercise verified closure in the real Windows worker sandbox**: adopted (2026-11-29 23:41, task 79, 3 min). The real Windows sandbox can verify regular inputs through the native path resolver. A red check stayed open, the first green closed it, and the dependent waited for the proof commit. Results: follow-up/fyld-queue/native-check.json.
- **claim-hint Show the first-pass command on a direct coding claim**: not-adopted (2026-11-29 23:37, task 78, 6 min). The hint prompted 2 of 2 workers to try verified closing. The native Windows runtime rejected the source twice. Both missed the committed handoff requirement, so the hint was removed. Results: follow-up/fyld-queue/claim-hint.json.
- **comparison Compare the revised candidate with stock, deployed and Superpowers**: measured (2026-11-29 23:30, task 76, 25 min). Ten Haiku runs repaired all four hidden cases. Both candidates committed two handoffs before cutoff. Stock and Superpowers completed two full turns each. Six token meters are lower bounds. Results: follow-up/fyld-queue/comparison.json.
- **model-brief Assign a model and hand off one small research task**: adopted (2026-11-29 23:05, task 75, 6 min). Two assigned sessions each took one confirmation after release. The compact research brief used 709 bytes against 1,882 and worked from an empty worker home. Untagged item and brief hashes matched the preceding revision. Results: follow-up/fyld-queue/model-brief.json.
- **first-pass Close a coding item from its first passing check**: adopted (2026-11-29 22:59, task 74, 9 min). One passing invocation closed the repaired coding item. Changes to the claimed source or test invalidated the observed check. A dependent needed a committed receipt and matching inputs. Results: follow-up/fyld-queue/first-pass.json.
- **finish-gates Remove two avoidable finish failures**: adopted (2026-11-29 22:49, task 73, 4 min). Test-only copies now close with both file ranges recorded. Copies touching production still block. Windows passed 70 checks and the network-disabled Linux pilot image passed 6. Results: follow-up/fyld-queue/finish-gates.json.
- **owner-controls Restore the candidate's owner controls and result citations**: adopted (2026-11-29 22:44, task 72, 3 min). 71 checks passed, including independent steer delivery across resume, pause and release, and result capture. A dependency named owner-controls now waits for the item. Results: follow-up/fyld-queue/owner-controls.json.

## Next

- nothing ready

## Proposed, waiting for the queue session

- endurance Compare native goals over compaction, restart and handover
- decision Select daily and long-session defaults

## Waiting on you

- nothing

## Waiting on other items

- nothing

## History

5 archived items. 5 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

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

