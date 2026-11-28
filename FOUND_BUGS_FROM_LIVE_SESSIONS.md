# Found bugs from live sessions

## 27 November 2026 · Delivery queue report

Reproduced on disposable boards. The fixes and tests are on `fix/harness-bug-regressions`.

| Report | Reproduction and fix |
| --- | --- |
| 1. Growing worker brief | 89 decisions made a 55,168-byte brief. It now shows at most 10 and links to the results ledger. |
| 2. Stale lanes | Registration listed old IDs without activity times. Lane and full status now show their last recorded activity when available. |
| 3. Overlap with an old task | An earlier open task produced a warning without a date. It now shows the other session's last board activity. |
| 4. Old pause reminder | Starting a queue item after release repeated a past task's pause note. The note stays with its record. |
| 5. Owner-held README | Finish instructed the worker to commit the reserved page. It now respects the `Never commit <path>` rule. |
| 6. Repetition numbers | The saved commits reproduced 1,698 → 1,710 repeated lines. A one-line change can complete a six-line match in two files. Finish explains the two counts. |
| 7. Release attribution | Git records the deletion of a tracked `STATE` file. Finish credits the session that released it. |
| 8. Duplicate refusal | A Python import header blocked finish. Matching code now shows both file ranges and import-only headers pass. |
| 9. Single session plan | Page refresh lost manual notes. The plan markers preserve owner edits, and stage notes can be archived without losing receipts. |
| 10. Self-reported goal edits | Editing the legacy file produced an owner notification. The live plan uses `SESSION.md`, and a goal command notifies peers once. |
| 11. Interactive questions | A running lane refused questions. The owner can select interactive mode for that session. |

A fresh startup archived 131 closed queue files in the test and preserved the active stage's
dependency, receipt and claim ownership. A stage correction changed one hunk in the page's
unified diff. The watcher captured the four later reports as review files.
[Original cases](harness/task-system/tests/test_live_queue_regressions.js) ·
[Fresh start](harness/task-system/tests/test_fresh_queue_session.js) ·
[Follow-up cases](harness/task-system/tests/test_followup_queue_reports.js) ·
[Watcher tests](tools/harness-bug-watcher.test.cjs)

### 12. Editing a running Bash script

The watcher captured the report. In a scratch run, Bash was waiting on input when an edit added a
step before its current position. It ran the new step, printed its start message twice, and exited
0. The task write hook had skipped `.sh` files, and the existing tests never attempted an edit
while Bash held the file open.

The shared write hook now checks the actual file Bash has open. It refuses Claude `Edit` and
`Write` requests and Codex `apply_patch` requests for an active `.sh` or `.bash` file. The test
holds two Bash jobs open and checks that the same-named file in another folder is editable. The
live file becomes editable after both jobs exit. The Windows check ran with Git Bash.
[Regression tests](harness/task-system/tests/test_running_script_edits.js).

### Sequential queue plans

A second plan initially inherited the old run's steer, stage note and result summaries. Queue
commands also rewrote the task board index. The regression runs two plans with five measured
stages. It checks the one live `SESSION.md` page, the archived first page, the retained result
used by the second plan and the new queue's rank order. The live page groups the goal, steer
summaries, ready stages, completed results and archive links. The test also checks a planner
starting after the previous session has finished.
[Sequential-run tests](harness/task-system/tests/test_sequential_queue_sessions.js).

The Windows suite also caught a watcher timeout when an atomic save landed during startup.
The watcher now checks the report contents every second, including after replacement.
[Atomic-save test](tools/harness-bug-watcher.test.cjs).

### One-minute profile smoke comparison

Claude Haiku ran the same coding fix and single queue stage in each profile. The grader ran the
unchanged checks offline. All six passed, and both harness queue runs saved a finished task and
a measured results row. The stock run wrote its check result to `SESSION.md`.

| Profile | Coding time | Coding tokens | Queue time | Queue tokens |
| --- | ---: | ---: | ---: | ---: |
| Stock | 11.5 s | 88,079 | 14.8 s | 114,587 |
| Deployed `ffc4259` | 14.2 s | 73,546 | 24.1 s | 157,444 |
| Updated `ea503cf` | 13.0 s | 73,264 | 32.8 s | 218,795 |

The updated queue used 61,351 more tokens and took 12 model turns against 10 on deployed. It
made six PowerShell calls against four and called the check again after finish.
Through six metered responses, the updated run read 1,008 more cached tokens. Its final two
responses read another 57,388. The receipts report how much cached context each response
reused. Exact attribution by prompt block would require capturing outgoing requests.
The fixed-input smoke checks used 104 coding bytes and 2,154 queue bytes,
down from 184 and 2,211 on deployed.

The exploratory run left the queue receipt implicit. Both harness variants produced correct
outputs and left the item queued. The controlled prompt required the same claim, check and finish.
[Results from both runs](follow-up/study-007/results/fast-smoke.json) ·
[Profile runner](tools/smoke-harness-profiles.cjs)

### Pre-merge quality review

All nine live trials passed on stock Claude Code, deployed `ffc4259` and fix branch `cdad6af`.
Across two queue trials, the fix branch used 409,218 raw tokens and $0.01332. Deployed used
402,836 and $0.01269. In both queue trials the fix branch sent 647 characters of hook context,
down from 673 on deployed.

Both harness profiles saved the exact check command, verdict and a result hash that matched
`reading.json`. Each fix-branch run kept the current goal and result summary together in
`SESSION.md`, its sole live queue page. One run also copied the check command onto the page.

The duplicate-block refusal now names both matching file ranges. The finish receipt explains
how a small edit can increase the repository's repetition count. These details help a reader
find the lines to review and tell which count controls the refusal.
[Refusal tests](harness/task-system/tests/test_followup_queue_reports.js) ·
[Receipt tests](harness/task-system/tests/test_live_queue_regressions.js)

All three one-line coding outputs had the same SHA-256. In the harness source, closed-item
archiving and the running-script check each live in a small module with their own regressions.
[Queue archive](harness/task-system/queue-archive.js) ·
[Running-script check](harness/task-system/running-script.js)

## 26 November 2026 · Long owner messages fill the session page

**Fixed on the review branch.** Seen on the FYLD reconstruction queue. A steer reached 845 characters on one line. The session page displayed the entire message and the recorded change together. Earlier steers had already been shortened by hand and the next `queue steer` brought the problem back.

**Reproduction.** In a disposable queue with one item, run `task.js queue steer "<a long owner message>" --change "Save the paired evidence."`, then `task.js queue page`. A test with a 681-character message produced a 746-character line in `SESSION.md`. A manual edit to that page disappears on refresh.

**Cause.** `steer()` writes both strings to the owner-steers section in `queue/GOAL.md`. `refreshPage()` copies that section into the session page. The section also feeds item briefs and the five most recent entries in the session handover. [Queue implementation](harness/task-system/queue.js) · [Existing steer test](harness/task-system/tests/test_queue_integrity.js)

**Expected behaviour.** Keep the dated original message available for audit. Show a short, plain-English account of what the owner asked and what was decided on the session page. Check that a second steer and a page refresh both preserve the summaries, the recorded words and the order of decisions.

**Live workaround.** FYLD keeps the originals in `task_list/STEERS_FULL.md` and short dated summaries in the goal's owner-steers section. Its board links directly to the goal. The installed harness reads the goal from `queue/GOAL.md`.
