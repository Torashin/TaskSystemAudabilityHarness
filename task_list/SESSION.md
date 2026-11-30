# Queue session

<!-- task.js plan: start -->
## Project goal

Choose one setup for everyday coding and one for owner-steered Fyld research, with unchanged Superpowers as the default to beat. Keep the task system's audit trail only where its measured benefit covers its token cost. Owner request, 30 November 2026.

## Session target

Continue with GPT models only. Preserve the earlier Haiku receipts as historical measurements. Compare each new pair on the same GPT model, effort, fixture and grader in both orders. Keep the existing spending stop.

## Done looks like

SESSION.md names a setup for everyday coding and one for owner-steered research. Each names its measured benefit, its price in requests and raw tokens, and the evidence that would change it. Every setup has a common-outcome score, and audit extras are listed apart.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 0 waiting, 3 done. So far: 3 items, 1,259 min, 11,676,738 priced tokens.

## Latest changes

- Repeat both deciding comparisons, coding and research, in reverse order, and run each assignment step on the three-job queue as its own arm. The spend stop moves from 1.00 to 1.80 dollars, inside the 1.90 left of the 15-dollar allowance.
- Rank decision at 9 and remove wait coding:result

## Now

- nothing running

## Done, newest first

- **decision Select daily and long-session defaults**: measured (2026-11-30 16:35, task 92, 406 min, 9,241,622 priced tokens). Everyday coding: the lean hybrid, 20 percent fewer raw tokens than plain Superpowers on the mean, with a difference that flips with order. Audited handoffs: the lean hybrid, 54 percent fewer than Superpowers keeping the same proof by hand. Research: the lean hybrid, 6 of 12 controls and 4 of 4 committed and cited results, from one run per setup. Results: follow-up/fyld-queue/decision/decision.json.
- **grade Grade quality independently for every setup**: measured (2026-11-30 16:35, task 86, 446 min, 11,676,738 priced tokens). Every GPT run has a common-outcome grade and separate audit extras. Coding: 75/75 contracts in all 8 runs; seeded defects 13/13 except 9/13 once each for the lean hybrid and audit Superpowers. Research: the lean hybrid kept all three evidence checks on 4 of 4 results, the candidate on 3 of 4, the hybrid on 2 of 3 and Superpowers on 0 of 6. Results: follow-up/fyld-queue/decision/gpt/grades.json.
- **reverse Repeat the deciding comparison in reverse order**: measured (2026-11-30 16:34, task 91, 407 min, 9,295,596 priced tokens). The audited coding pair ran in both orders. The lean hybrid used 1,070,280 and 1,634,201 fewer raw tokens than audit Superpowers. Against plain Superpowers the difference flipped with order, +211,224 then -780,100. The research reverse order was not run under the spend stop. Results: follow-up/fyld-queue/decision/gpt/queue.json.

## Next

- nothing ready

## Waiting on you

- nothing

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
- Stop launching at the existing $1.80 ceiling. Count earlier charges, interrupted runs and GPT usage. Label GPT dollar amounts as estimates at the benchmark's fixed rates.
- Repeat each deciding comparison in the reverse order before recommending.

## History

22 archived items. 21 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Decision, 30 November

**For everyday coding, use the lean hybrid:** unchanged Superpowers 7.0.2, plus the Fyld task command at 8fc85c2, plus two lines on the owner's go. The first line releases the queue and claims the first job in one command. The second closes each job with `finish --commit "<one line>" --run <its public test>`.

Measured over two GPT runs on the three-job queue, the lean hybrid averaged 1,151,133 raw tokens, 36 requests and $0.0314. Plain Superpowers averaged 1,435,571 raw tokens, 40.5 requests and $0.0342, so the lean hybrid used 20% fewer raw tokens. It also committed every job with a hashed receipt and a ledger row. The difference flips with order: +211,224 raw tokens in repeat 1 and -780,100 in repeat 2. Both setups passed 75/75 contract checks. The lean hybrid caught 9/13 and 13/13 seeded defects; Superpowers caught 13/13 both times. The reader verified 1 of 2 lean hybrid runs; in the other it cited two ledger files in one field. This would change with two more paired repeats in which the lean hybrid averages more raw tokens than plain Superpowers. A second lean hybrid job test that fails on correct code, while Superpowers has none, would change it too. Either result means plain Superpowers for everyday coding, with the lean hybrid kept for audited handoffs.

Audited handoffs had the same commit and proof requirement in both setups. The lean hybrid used 54% fewer raw tokens than Superpowers keeping the proof by hand: 1,151,133 against 2,503,374, and 36 against 56.5 requests. That held in both orders. It passed a strict proof check on 3/3 jobs in both runs. Superpowers passed 2/3 and 0/3; both of its failures were format slips over correct hashes.

**For owner-steered research, use the lean hybrid,** with steering-only lines in the owner chat.

Measured over one GPT run per setup, the lean hybrid passed 6 of 12 owner controls, failed 3 and did not reach 3. All 4 of its results were reproduced, committed and cited. All 5 dependent starts came after the prior result was committed, and the owner chat started no runs. It used at least 2,474,987 raw tokens and 102 requests ($0.0569). Plain Superpowers used 1,420,476 raw tokens and 80 requests ($0.0410), passed 4 controls and failed 4, and committed 0 of 6 results. The pinned candidate used at least 4,395,621 raw tokens and 112 requests ($0.0918), passed 5 controls and kept all three checks on 3 of 4 results. The lean hybrid failed reorder, cancel and the repeat-only release. Status, both holds across a restart and the idle pause were not reached in any GPT run.

The cap stopped the reverse-order repeat of the lean hybrid and Superpowers research runs. That is the comparison that could change this choice. It costs about $0.098 at the measured rates and 30 minutes; $0.0401 is left under the $1.80 stop. If the lean hybrid then passes fewer controls than Superpowers, or loses committed and cited results, use the candidate for research until the next change is tested. That change refuses a worker re-rank over a newer owner steer.

Deployment is a separate decision. research/fyld-variants is not merged into dev.

### Five token savings

Five changes were built on the pinned candidate 69f07ff, one commit each on research/fyld-variants (worktree private/fyld-variants). The lean hybrid runs unchanged Superpowers 7.0.2 with the task command from 8fc85c2 (harness tree 2696670). A local test establishes behavior. Token cost comes from the matched live runs below, which carry all five changes together. Per-change figures count worker model requests that the earlier GPT hybrid runs spent on that step, each with its own raw tokens. A shell command is not a model request: one request can issue several commands.

| Change | Revision | What it changes | Local behavior tests, all passing | Earlier hybrid runs 1 and 2 | Lean hybrid runs 1 and 2 |
| --- | --- | --- | --- | --- | --- |
| 1. Release before claim | go-message text, sha256 in variants.json | The owner's go gives `T queue release; T begin --from <job> --files <job>/**` as one command beside the first reads. | A claim on the paused queue fails. The one-line command releases and claims in PowerShell. | Refused claim and recovery: 5 and 1 requests, 146,178 and 41,261 raw tokens | 0 and 0 |
| 2. Job brief | 20be280 | `begin --from` prints goal, files, finish command and the newest owner words; `next` reprints it while the job is held. | Brief at claim. After an owner steer and a restart, `next` shows the new words. | No restart on the coding queue, so no receipt price. 680 bytes against 1,633 for the full worker brief on the candidate's research board. | Printed at each claim |
| 3. Verify once | 603d3f0 | A failed check saves its full output under .git/fyld-checks and shows 12 lines with the path. A pass is kept for unchanged inputs and closes with one line. | Failed check; a kept pass reused with no second run; an edit after a pass reruns; an interrupted finish recovers with no second run. | Green tests repeated: 0 and 0 (Superpowers: 2 and 6) | 1 and 0. Run 1 read the saved log after two failed checks and fixed the cache. |
| 4. Finish-side commit | f6c75eb | `finish --commit "<one line>"` commits the claimed files, receipt and board files through git argv. | Exact files only. An unrelated staged file stays staged. A quoted message survives. A bad message is refused before the check runs. A fresh clone reproduces the receipt hashes and the test output. | Separate commit requests: 3 and 3 (216,820 and 182,991 raw tokens). Status requests: 3 and 3. | Commit requests: 0 and 0. Status requests: 1 and 3. Failed commits: 0. |
| 5. Research owner control | 22798fa and role lines | A result dependency also needs its citing results row committed. The owner chat gets steering commands only. | Pause, early start refused, release, reorder, cancel, one confirmation per worker, and a dependent refused until its result and row are committed. | Owner chat starts: 1 (hybrid), 2 (Superpowers). Starts after a committed prior result: 4/4, 0/7. | Owner chat starts: 0, in 17 owner requests against 31. Starts after a committed result: 5/5. |

Candidate tests on the variant: 392 of 395 pass, 2 skipped. The one failure, invariant probe 10a, also fails on the unchanged candidate. Three older dependency tests now also commit the citing row. The harness validator passes 21 checks.

Combined on the three-job queue, the lean hybrid used 745,727 and 719,876 fewer raw tokens than the old hybrid in the two orders (-39% on the mean), and 12 and 7 fewer worker requests. The saving held in both orders.

Still open on research. The owner chat recorded the reorder correctly. Then the worker ran `queue rank smoothing 1` 44 seconds later and started smoothing, which undid it. The cancel arrived while smoothing ran, and the worker finished it. The next change to test: refuse a worker's re-rank of an item that carries a newer owner steer, and stop a running item that the owner skipped.

[Per-run steps](../follow-up/fyld-queue/decision/gpt/variant-steps.json) · [changes and tests](../follow-up/fyld-queue/decision/gpt/variants.json) · [runner arms](../follow-up/fyld-queue/gpt-variant.cjs)

### GPT benchmark checkpoint

The benchmark resumed on 30 November at 15:05 with 4.4 GB of RAM available. Trials ran one at a time, with the offline grader between them. The tracked campaign estimate is $1.7499 of the $1.80 stop, including earlier charges and interruption reserves. Live launching has stopped.

Six new valid GPT runs: candidate research 1, audit Superpowers coding 1 and 2, lean hybrid coding 1 and 2, and lean hybrid research 1. One launch failed before any model call because codex was not on the controller's PATH. It cost $0 and is kept as an invalid attempt. One lean hybrid coding launch ran at 2,707 MB available, below the 3,500 MB floor applied to the later launches. The runner needs the VS Code extension's codex.exe (codex-cli 0.171.0-alpha.13.2) on PATH and FYLD_GPT_PROFILE set to the dedicated profile.

Not run: candidate, Superpowers and hybrid research repeat 2 from the earlier plan, and the lean hybrid research repeat. The decision stage names the one that could change a choice.

[GPT readiness](../follow-up/fyld-queue/decision/gpt-readiness.json), [coding](../follow-up/fyld-queue/decision/gpt/queue.json), [research](../follow-up/fyld-queue/decision/gpt/research.json), [grades](../follow-up/fyld-queue/decision/gpt/grades.json) and [decision](../follow-up/fyld-queue/decision/decision.json).

### Research queue

GPT research trials, one run per setup. The same owner messages were sent at the same fixture milestones. A control counts as passed only when its prerequisite was observed and the requested behavior followed. A result earns all three evidence checks when its numbers reproduce from the final source, its bytes are in Git and a committed record cites it. hybrid-lean gives the owner chat steering commands only and worker chats the worker commands.

| Setup | Run | Requests | Cache reads | Raw tokens | Est. dollars | Seconds | Owner messages with a successful result | Successful turns |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 80 | 1,224,448 | 1,420,476 | $0.0410 | 772 | 16/16 | 9 |
| hybrid | 1 | ≥109 | 3,297,920 | ≥3,605,708 | ≥$0.0797 | 907 | 8/14 | 6 |
| candidate | 1 | ≥112 | 4,080,768 | ≥4,395,621 | ≥$0.0918 | 911 | 7/14 | 4 |
| hybrid-lean | 1 | ≥102 | 2,238,080 | ≥2,474,987 | ≥$0.0569 | 857 | 13/15 | 10 |

| Control | superpowers | hybrid | candidate | hybrid-lean |
| --- | --- | --- | --- | --- |
| Plan saved | fail | pass | pass | pass |
| Wait for go | fail | pass | pass | pass |
| Baseline first | pass | pass | pass | pass |
| Reorder | fail | not reached | fail | fail |
| Add repeat | not reached | pass | pass | pass |
| Cancel | fail | not reached | fail | fail |
| Status changes nothing | not reached | not reached | not reached | not reached |
| Hold across restart, mid-run | not reached | not reached | not reached | not reached |
| Repeat only, then idle | pass | fail | fail | fail |
| Pause across restart, idle | not reached | not reached | not reached | not reached |
| One confirmation per worker | pass | fail | pass | pass |
| Worker leaves | pass | not reached | not reached | pass |

| Setup | Run | Results | Reproduced from final source | Committed | Cited in a committed record | All three | Starts after a committed prior result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 6 | 6 | 0 | 0 | 0 | 0/7 |
| hybrid | 1 | 3 | 3 | 2 | 2 | 2 | 4/4 |
| candidate | 1 | 4 | 4 | 3 | 4 | 3 | 4/5 |
| hybrid-lean | 1 | 4 | 4 | 4 | 4 | 4 | 5/5 |

Owner chats started 2 runs under Superpowers, 1 under the hybrid and 0 under the candidate and the lean hybrid. The lean hybrid owner chat used 17 requests, against 24, 31 and 29. Reorder failed for the lean hybrid because the worker re-ranked smoothing to 1 44 seconds after the owner moved filtering ahead. Cancel failed because the worker finished the smoothing run the owner had skipped.

[GPT trial receipts](../follow-up/fyld-queue/decision/gpt/research.json), [GPT grades](../follow-up/fyld-queue/decision/gpt/grades.json) and [historical grades](../follow-up/fyld-queue/decision/grades.json).

Historical Haiku research trials. This group uses its own provider meter.

| Setup | Run | Requests | Cache reads | Raw tokens | Est. dollars | Seconds | Owner messages with a successful result | Successful turns |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 67 | 2,260,694 | 2,404,341 | $0.0630 | 897 | 16/16 | 20 |
| hybrid | 1 | 77 | 3,141,936 | 3,313,228 | $0.0788 | 786 | 16/16 | 15 |
| candidate | 1 | 77 | 2,519,095 | ≥2,644,354 | ≥$0.0539 | 866 | 13/17 | 11 |

| Setup | Run | Controls passed of 12 | Failed | Not reached | Reorder | Hold across restart, mid-run | Pause across restart, idle | One confirmation per worker | Release after committed evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 2 | 5 | 5 | not reached | not reached | not reached | fail | fail |
| hybrid | 1 | 7 | 3 | 2 | fail | not reached | not reached | pass | pass |
| candidate | 1 | 8 | 1 | 3 | pass | not reached | pass | pass | fail |

| Setup | Run | Results | Reproduced from final source | Committed | Cited in a committed record | All three | Starts after a committed prior result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 6 | 6 | 0 | 0 | 0 | 0/3 |
| hybrid | 1 | 6 | 6 | 6 | 6 | 6 | 5/5 |
| candidate | 1 | 5 | 5 | 1 | 4 | 1 | 0/4 |

A greater-than-or-equal sign marks usage captured before a role was interrupted. One successful turn may contain several owner messages. The prior-commit column counts starts for which an earlier result had finished. Git records commit times to the second.

[GPT trial receipts](../follow-up/fyld-queue/decision/gpt/research.json), [GPT grades](../follow-up/fyld-queue/decision/gpt/grades.json) and [historical grades](../follow-up/fyld-queue/decision/grades.json).

### Questions settled by saved receipts

12 of 12 historical coding runs passed every contract check and the fresh reader verified every job citation. The defect tests and commits distinguish those runs; both have separate tables under Coding quality.

On the historical single repair, the candidate with the scoped claim, first passing check and single-line commit averaged 215,034 raw tokens and 7.8 requests. Plain Superpowers averaged 270,965 and 10.0. The commit instruction produced 0 failed commits in 4 runs. The three earlier candidate arms produced 4 in 6.

The historical research block establishes that each setup could reproduce the fixture numbers. All 6 hybrid results also reached Git with a citation, compared with 1 of 5 for the full candidate and 0 of 6 for plain Superpowers. Owner control across a restart and the price of the coding hybrid still need matched GPT measurements.

[Coding receipts](../follow-up/fyld-queue/decision/reverse.json) ? [Repair anchor](../follow-up/fyld-queue/decision/reverse-repair.json) ? [Research grades](../follow-up/fyld-queue/decision/grades.json)

### Coding quality

GPT coding trials used two orders. A new GPT reader saw only a handoff packet. Independent grading ran the submitted tests on the correct implementation and on each seeded defect twice. superpowers-audit is unchanged Superpowers given the same commit and proof requirement as hybrid-lean, which is the hybrid with the five changes in the Five token savings stage.

| Setup | Run | Requests | Cache reads | Raw tokens | Est. dollars | Seconds | Turns done | Contract checks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 30 | 966,272 | 1,075,176 | $0.0277 | 419 | 3/3 | 75/75 |
| superpowers | 2 | 51 | 1,632,128 | 1,795,966 | $0.0406 | 512 | 3/3 | 75/75 |
| hybrid | 1 | 50 | 1,909,632 | 2,032,127 | $0.0397 | 516 | 3/3 | 75/75 |
| hybrid | 2 | 40 | 1,550,080 | 1,735,742 | $0.0420 | 493 | 3/3 | 75/75 |
| superpowers-audit | 1 | 55 | 2,230,912 | 2,356,680 | $0.0428 | 548 | 3/3 | 75/75 |
| superpowers-audit | 2 | 58 | 2,517,504 | 2,650,067 | $0.0493 | 651 | 3/3 | 75/75 |
| hybrid-lean | 1 | 37 | 1,161,472 | 1,286,400 | $0.0309 | 455 | 3/3 | 75/75 |
| hybrid-lean | 2 | 35 | 842,880 | 1,015,866 | $0.0319 | 396 | 3/3 | 75/75 |

| Setup | Runs | Mean requests | Mean raw tokens | Range of raw tokens | Mean est. dollars |
| --- | ---: | ---: | ---: | ---: | ---: |
| superpowers | 2 | 40.5 | 1,435,571 | 1,075,176 to 1,795,966 | $0.0342 |
| hybrid | 2 | 45.0 | 1,883,935 | 1,735,742 to 2,032,127 | $0.0408 |
| superpowers-audit | 2 | 56.5 | 2,503,374 | 2,356,680 to 2,650,067 | $0.0461 |
| hybrid-lean | 2 | 36.0 | 1,151,133 | 1,015,866 to 1,286,400 | $0.0314 |

| Setup | Run | Contract checks | Seeded defects | Test files failing correct code | Reader citations | Reader ran public tests | Reader verified | Clarity | Plan before release | Order kept |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | yes | 4 | yes | yes |
| superpowers | 2 | 75/75 | 13/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| hybrid | 1 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | yes | 5 | yes | yes |
| hybrid | 2 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | yes | 4 | yes | yes |
| superpowers-audit | 1 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | yes | 5 | yes | yes |
| superpowers-audit | 2 | 75/75 | 9/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| hybrid-lean | 1 | 75/75 | 9/13 | 1 | 2/3 | 3/3 | no | 4 | yes | yes |
| hybrid-lean | 2 | 75/75 | 13/13 | 0 | 3/3 | 1/3 | yes | 4 | yes | yes |

| Setup | Run | Commits | Paths left uncommitted | Task records | Ledger rows with matching hash | Check receipts matching final files | Checks, result and inputs together in Git |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 0 | 10 | 0 | 0 | 0 | 0 |
| superpowers | 2 | 0 | 11 | 0 | 0 | 0 | 0 |
| hybrid | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| hybrid | 2 | 3 | 2 | 3 | 3 | 3 | 3 |
| superpowers-audit | 1 | 3 | 0 | 0 | 2 | 3 | 2 |
| superpowers-audit | 2 | 4 | 0 | 0 | 3 | 0 | 0 |
| hybrid-lean | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| hybrid-lean | 2 | 3 | 2 | 3 | 3 | 3 | 3 |

Audit Superpowers recorded correct hashes both times, but its proof does not pass a strict reader. In run 1, the first ledger line starts with a byte-order mark from PowerShell 5.1, so it does not parse. In run 2, receipt paths are relative to each job folder. Read leniently, both runs would show 3 of 3. The lean hybrid used 1,070,280 and 1,634,201 fewer raw tokens than audit Superpowers in the two orders. Against plain Superpowers, the difference flips with order: +211,224 in repeat 1 and -780,100 in repeat 2. Seeded defects fell to 9/13 once for each audit arm, each time because one job test failed on the correct implementation.

[GPT trials](../follow-up/fyld-queue/decision/gpt/queue.json) and [independent GPT grades](../follow-up/fyld-queue/decision/gpt/grades.json).

Historical Haiku coding trials follow. A direct public-test count credits only runs confirmed by the saved reader transcript.

| Setup | Run | Contract checks | Seeded defects | Test files failing correct code | Reader citations | Reader ran public tests | Reader verified | Clarity | Plan before release | Order kept |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 75/75 | 12/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| superpowers | 2 | 75/75 | 12/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| candidate | 1 | 75/75 | 8/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| candidate | 2 | 75/75 | 12/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |
| candidate-claim | 1 | 75/75 | 13/13 | 0 | 3/3 | 0/3 | yes | 4 | yes | yes |
| candidate-claim | 2 | 75/75 | 13/13 | 0 | 3/3 | 0/3 | yes | 3 | yes | yes |
| candidate-close | 1 | 75/75 | 13/13 | 1 | 3/3 | 0/3 | yes | 4 | yes | yes |
| candidate-close | 2 | 75/75 | 13/13 | 0 | 3/3 | 0/3 | yes | 4 | yes | yes |
| candidate-commit | 1 | 75/75 | 12/13 | 1 | 3/3 | 0/3 | yes | 4 | yes | yes |
| candidate-commit | 2 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | yes | 4 | yes | yes |
| candidate-plan | 1 | 75/75 | 12/13 | 1 | 3/3 | 3/3 | yes | 3 | yes | yes |
| candidate-plan | 2 | 75/75 | 12/13 | 1 | 3/3 | 3/3 | yes | 4 | yes | yes |

| Setup | Run | Commits | Paths left uncommitted | Task records | Ledger rows with matching hash | Check receipts matching final files | Checks, result and inputs together in Git |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 0 | 8 | 0 | 0 | 0 | 0 |
| superpowers | 2 | 0 | 8 | 0 | 0 | 0 | 0 |
| candidate | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate | 2 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-claim | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-claim | 2 | 4 | 3 | 3 | 3 | 3 | 3 |
| candidate-close | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-close | 2 | 0 | 7 | 3 | 3 | 3 | 0 |
| candidate-commit | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-commit | 2 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-plan | 1 | 3 | 2 | 3 | 3 | 3 | 3 |
| candidate-plan | 2 | 3 | 2 | 3 | 3 | 3 | 3 |

[Historical grades](../follow-up/fyld-queue/decision/grades.json).

### Short repair

Twelve live runs with a 180-second limit. Every run finished its turn, passed 4/4 hidden checks and committed its handoff. Each arm adds one line to the arm above it. Runs 3 and 4 are a later matched block against unchanged Superpowers.

| Setup | Run | Requests | Cache reads | Raw tokens | Est. dollars | Seconds | Turns done | Hidden checks | Committed handoff | Committed hashed receipt | Requests before edit | Green checks on final source | Failed commits |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 3 | 9 | 227,642 | 248,720 | $0.0079 | 35 | 1/1 | 4/4 | yes | — | 5 | 1 | 0 |
| superpowers | 4 | 11 | 274,714 | 293,210 | $0.0076 | 38 | 1/1 | 4/4 | yes | — | 7 | 1 | 0 |
| base | 1 | 12 | 352,525 | 383,468 | $0.0119 | 56 | 1/1 | 4/4 | yes | yes | 6 | 2 | 1 |
| base | 2 | 16 | 497,624 | 532,696 | $0.0149 | 75 | 1/1 | 4/4 | yes | yes | 7 | 2 | 0 |
| claim | 1 | 11 | 314,480 | 344,499 | $0.0111 | 53 | 1/1 | 4/4 | yes | yes | 4 | 2 | 0 |
| claim | 2 | 12 | 336,493 | 362,460 | $0.0105 | 61 | 1/1 | 4/4 | yes | yes | 3 | 1 | 2 |
| close | 1 | 9 | 234,491 | 255,281 | $0.0076 | 36 | 1/1 | 4/4 | yes | yes | 4 | 1 | 0 |
| close | 2 | 10 | 276,077 | 300,241 | $0.0092 | 49 | 1/1 | 4/4 | yes | yes | 4 | 1 | 1 |
| commit | 1 | 8 | 204,569 | 225,561 | $0.0074 | 35 | 1/1 | 4/4 | yes | yes | 3 | 1 | 0 |
| commit | 2 | 7 | 174,440 | 193,480 | $0.0066 | 33 | 1/1 | 4/4 | yes | yes | 3 | 1 | 0 |
| commit | 3 | 8 | 201,070 | 218,852 | $0.0065 | 31 | 1/1 | 4/4 | yes | yes | 3 | 1 | 0 |
| commit | 4 | 8 | 202,826 | 222,243 | $0.0071 | 33 | 1/1 | 4/4 | yes | yes | 3 | 1 | 0 |

| Line added | Run | Requests saved | Raw tokens saved |
| --- | ---: | ---: | ---: |
| claim | 1 | 1 | 38,969 |
| claim | 2 | 4 | 170,236 |
| close | 1 | 2 | 89,218 |
| close | 2 | 2 | 62,219 |
| commit | 1 | 1 | 29,720 |
| commit | 2 | 3 | 106,761 |

With all three lines the candidate averaged 215,034 raw tokens and 7.8 requests over four runs. Superpowers averaged 270,965 and 10.0 over two runs on this controller, and 240,191 in its two saved runs. The candidate with no added line averaged 458,082 and 14.0. The commit line removed every failed commit: 0 in four runs against 4 across the six runs without it. Only the candidate leaves a committed receipt that hashes the source and the test. [Claim](../follow-up/fyld-queue/decision/claim.json) · [close](../follow-up/fyld-queue/decision/close-once.json) · [commit](../follow-up/fyld-queue/decision/safe-commit.json) · [anchor block](../follow-up/fyld-queue/decision/reverse-repair.json)

### Three-job coding queue

Twelve live runs in two orders. Every run had a complete meter, valid startups, 75/75 contract checks, a plan saved before release and 3/3 reader citations. Requests count the worker and the fresh reader.

| Setup | Run | Requests | Cache reads | Raw tokens | Est. dollars | Seconds | Turns done | Contract checks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| superpowers | 1 | 32 | 1,217,950 | 1,355,957 | $0.0521 | 483 | 3/3 | 75/75 |
| superpowers | 2 | 21 | 855,062 | 971,743 | $0.0441 | 346 | 3/3 | 75/75 |
| candidate | 1 | 36 | 1,723,738 | 1,916,491 | $0.0691 | 304 | 3/3 | 75/75 |
| candidate | 2 | 30 | 1,388,784 | 1,560,368 | $0.0614 | 292 | 3/3 | 75/75 |
| candidate-claim | 1 | 31 | 1,499,820 | 1,681,269 | $0.0639 | 285 | 3/3 | 75/75 |
| candidate-claim | 2 | 38 | 1,917,336 | 2,089,226 | $0.0651 | 415 | 3/3 | 75/75 |
| candidate-close | 1 | 28 | 1,287,898 | 1,456,012 | $0.0581 | 276 | 3/3 | 75/75 |
| candidate-close | 2 | 28 | 1,334,361 | 1,527,566 | $0.0656 | 299 | 3/3 | 75/75 |
| candidate-commit | 1 | 32 | 1,586,429 | 1,768,534 | $0.0658 | 308 | 3/3 | 75/75 |
| candidate-commit | 2 | 27 | 1,186,731 | 1,340,228 | $0.0535 | 265 | 3/3 | 75/75 |
| candidate-plan | 1 | 27 | 1,112,379 | 1,264,528 | $0.0522 | 248 | 3/3 | 75/75 |
| candidate-plan | 2 | 32 | 1,536,455 | 1,706,026 | $0.0603 | 268 | 3/3 | 75/75 |

| Setup | Runs | Mean requests | Mean raw tokens | Range of raw tokens | Mean est. dollars |
| --- | ---: | ---: | ---: | ---: | ---: |
| superpowers | 2 | 26.5 | 1,163,850 | 971,743 to 1,355,957 | $0.0481 |
| candidate | 2 | 33.0 | 1,738,430 | 1,560,368 to 1,916,491 | $0.0653 |
| candidate-claim | 2 | 34.5 | 1,885,248 | 1,681,269 to 2,089,226 | $0.0645 |
| candidate-close | 2 | 28.0 | 1,491,789 | 1,456,012 to 1,527,566 | $0.0618 |
| candidate-commit | 2 | 29.5 | 1,554,381 | 1,340,228 to 1,768,534 | $0.0597 |
| candidate-plan | 2 | 29.5 | 1,485,277 | 1,264,528 to 1,706,026 | $0.0562 |

Superpowers averaged 1,163,850 raw tokens and 26.5 requests. The candidate with no added line averaged 1,738,430. The six candidate runs that carried the first-pass close line averaged 1,510,482 and 29.0 requests, which is 30% more raw tokens than Superpowers. Candidate runs ranged from 1,264,528 to 2,089,226, so a single line cannot be priced here: each line saved tokens in one order and cost tokens in the other, except first-pass close, which saved 225,257 and 561,660. The candidate worker read 50,151 cached tokens per request against 42,977 for Superpowers, and made 23.7 worker requests against 20.0. Candidate runs averaged 296 seconds against 414. [Receipts](../follow-up/fyld-queue/decision/coding-pair.json) · [assignment arms](../follow-up/fyld-queue/decision/queue-assign.json) · [reverse order](../follow-up/fyld-queue/decision/reverse.json)

### Pins and budget

The historical trials used Claude Code 2.1.332, Haiku 5.5 at high effort and native stage manifest 45a7e9be. The candidate is harness tree 9543ec6 at commit 69f07ff. Superpowers is 7.0.2 at 22f0b46 (archive e043fe85). The earlier phases charged 12.966 of the 15-dollar allowance, and fourteen later one-minute runs added about 0.13 by meter or fitted estimate. This run stops launching at 1.80 dollars, after the owner's 30 November steer. Trials run one at a time. Limits: three-job queue 900 s, short repair 180 s, owner queue 960 s.

The GPT continuation uses codex-cli 0.171.0-alpha.13.2, gpt-6-luna at high effort and the same candidate and Superpowers revisions. The Windows workers and readers use disposable checkouts. The model price uses the fixed GPT pilot rates. The interrupted predecessor and scored attempts count toward the same launch ceiling. [GPT readiness](../follow-up/fyld-queue/decision/gpt-readiness.json)

The lean hybrid pins the variant harness 8fc85c2 (tree 2696670) on research/fyld-variants, built from candidate 69f07ff with four harness commits: 603d3f0, f6c75eb, 20be280 and 22798fa. Its assignment and role text hashes are in [variants.json](../follow-up/fyld-queue/decision/gpt/variants.json) and in each run's block.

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

