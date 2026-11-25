# Checking the Studies 3-4 production audit, and the fixes that follow

**25 November 2026.** An audit of the `queue-steering` branch at commit `b29ad52` asked whether the experiment queue could run unattended over a weekend. Its answer was no. This page records an independent check of each claim in that audit, what the check found, and the fixes and retests that follow. Fixes are made on the `queue-steering` branch after `b29ad52`, to be merged into `dev` once they pass.

Terms used below:

- **Queue item:** one experiment, kept as `task_list/queue/<id>.md`. Its `status` moves from queued to taken to done (or skipped).
- **Results row:** one line in `task_list/results.jsonl`, written by `task.js finish` for a queue item. It holds the verdict, the summary and the results file's path and SHA-256 hash.
- **Claim:** the folder `task_list/.ids/item-<id>`. Creating it is how one `begin` takes an item, so two sessions cannot both take it.
- **Lane:** the one session that runs a queue for the owner. Other sessions may only propose items to it.
- **Live page:** `task_list/SESSION.md`, rewritten by `task.js` after every queue change.
- **The fixed run:** `harness-3`, the only Study 4 harness run made after the last fix (`b29ad52`).
- **Blob ID:** the ID Git gives a file's committed bytes. On Windows these bytes can differ from the working file's bytes, because Git turns CRLF line endings into LF.

## How the claims were checked

- **Harness behaviour:** one script ran each claimed failure in its own temporary Git repository against `b29ad52`'s `task.js` and hooks. 12 of 12 reproduced. The 56 existing tests in the queue-claim, lean-flow and lean-hook files all passed, so none of these paths was covered.
- **Archived runs:** the eight Study 4 archives (`follow-up/study-004/results/archive/*.tgz`) were extracted. Their Git history, result files and event streams were compared with the audit's numbers. The token figures came from the run's local transcript, because the archived event stream records only 836 of the run's 62,866 output tokens.
- **Graders:** each grader was run on copies, with a reference run forced to fail and with empty repositories. The measurements were recomputed with separate code from each run's first-commit CSV files.
- **Cited sources:** the Anthropic and Karpathy pages the audit cites were read for the points it draws from them.

## Results

### Harness behaviour

| Audit claim | Result | What the check showed |
|---|---|---|
| The queue starts without checking its dependencies | Confirmed | A waits on B, B waits on A, C waits on the unknown `Z9`: all three adds succeeded. `next` then printed "No item is ready. Stop here unless the user said otherwise." with nothing done. |
| `finish --item` closes an item the owner is holding | Confirmed | `begin --from E1` was refused because E1 waited on the owner. An unrelated task then closed E1 as `adopted` with `finish --item E1`, and a new session was offered E1's dependent. |
| An adoption with no evidence releases its dependent | Confirmed | The row had no results file and an empty summary. The item waiting on `E1:adopted` became ready. |
| A dependent on a result stays ready after the result file is removed or replaced | Confirmed | It stayed ready in both cases. The check only asks whether a row names a file. |
| An interrupted `begin` leaves an item nobody can take | Confirmed | `next` kept offering the item. Every `begin` was refused ("just taken"), `finish --item` was refused too, and there was no task record to adopt. |
| (Found by this check) `begin` interrupted after writing the task record | Worse than the audit says | The session holding the record cannot finish it either: `finish` tries to claim the item again and its own claim refuses it. |
| A failed write of the finished record releases the dependent | Confirmed, lower severity | The task stayed open while its item was done, and a new session was offered the dependent. Running `finish` again does recover. |
| An owner's skip during a claim is lost | Confirmed | The skip and the claim both reported success. The item ended up taken and the skip reason disappeared, because the claim wrote back item text it had read before the skip. |
| A second research session can accept another's proposal | Confirmed | `queue rank` refuses only the session that made the proposal. |
| A decision written in `finish --left` is not handed on | Partly | It is missing from the live page and from `next --brief`. `begin` prints the most recent finished task's left-over, so the very next item sees it once. Two items later it is gone. |
| On a `docs/tasks` board the hooks name a file that does not exist | Confirmed | The compaction note says `task_list/SESSION.md`. The page is written to `docs/tasks/SESSION.md`. |
| The ask and stop hooks depend on this session having taken an item | Confirmed | A question was allowed while the queue was being built and refused after it finished. A new session was never treated as running the queue. |
| The page shows at most 25 finished items and the brief only direct predecessors | Confirmed | `queue.js` lines 218-219 and 189. |

### Archived runs and token use

| Audit claim | Result | What the check showed |
|---|---|---|
| None of the 34 result files exists in the commit its row names | Confirmed | 36 rows, 34 with a results file, 0 of 34 present at the named commit. The named commit is always the parent of the commit holding the work. It cannot be anything else: `finish` writes the row before the work is committed, and `results.jsonl` is in that commit. |
| The stored hashes match the working files, not the committed files | Confirmed | 34 of 34 match the archived working file, 0 of 34 the committed blob, and 34 of 34 once LF is turned back into CRLF. `evaluate.py` writes in text mode on Windows, and Git for Windows sets `core.autocrlf=true` for the whole system. |
| 16 compactions, two explicit reads of the live page | Confirmed | Both reads came before E1 finished. 13 compactions followed with no read. The page reached the model by no other route. The compaction note carried only a one-line state and a request to re-read. |
| 6,106,863 raw tokens; cache reads 89.5%; output 1.0% | Confirmed | Lane 5,927,849 plus research 179,014. |
| First request 41,800 input tokens; median 57,433 over 100 steps; 33 tools, 25 skills, no MCP servers at start | Confirmed | First request: 2 uncached + 30,235 cache reads + 11,563 cache writes. |
| The live page counted 1,128,093 priced tokens against the study's 1,966,211 | Confirmed | 52 of the lane's 100 messages fall outside begin-to-finish windows: commits, `next`, reading notes and owner replies. They hold 43% of the priced total. 1-hour cache writes, priced at twice the input rate, are 57% of the priced total. Cache reads are 27%. |
| The meter prices cache reads at 0.1 for every model | Confirmed | Anthropic lists 0.05 for Opus 5.5 and Sonnet 5.5 and 0.1 for Haiku 5.5. |
| The notes check shows only that the model found a constant | Confirmed, and wider | One search before any item returned all 11 planted constants. E4 to E8 and E10 used searches or the first few thousand bytes. |
| All three harness runs spent an experiment on window 4 against 5 | Confirmed | Window 4 and window 5 smooth over the same five samples. `harness-3` called window 4 "a gap" in the queue's coverage and ran it. `harness-2` ran it, then explained the equivalence in its README. |
| The fresh-worker arm used 15.04M raw tokens with 13 subagents | Confirmed | 15,042,169. |
| Study 3: 5 of 5 ordinary runs passed; 2 of 3 with a re-read reminder against 0 of 3 without; about 113k tokens per step | Confirmed, one detail | The 113k figure is the mean of two runs' medians (130,029 and 96,332). The 405k figure for field lanes is stated in the report, but its data is not in the repository. |

### Graders

| Audit claim | Result | What the check showed |
|---|---|---|
| A failed reference run gives 9 of 9 real numbers | Confirmed, and worse | `grade2.cjs` ignores the reference run's exit status and reuses one output file. When every reference run fails, two missing values compare equal. When only some fail, those items take the previous item's value: with median smoothing broken, E7, E8 and E10 all took E6's result. |
| A dependent start with no predecessor finish time passes | Confirmed | A missing time is an empty string, and every time sorts after it. An empty run also passes, because "every item in an empty list" is true. |
| The goal-only runs lacked E7, E8 and E10, and the report called them mismatches | Confirmed | Each goal-only run matched 6 of 6 outputs present. The Study 4 report says "3 items whose numbers did not match". |
| "11 of 11 fully auditable" leaves out the failed E3, and no check reads the row's commit or hash | Confirmed | The quality grader lists only items with a `results.json`. Its number check matches any "2" or "5" anywhere in the README. |
| The proposal check rewards one fixed number | Confirmed | Its answer is threshold 0.45 with the mean filter, as proposed. On the adopted median setup the right result is error 2, which the check would mark wrong. |
| The window-4 question earns a point for any mention of window 4 | Confirmed | A correct explanation, a wrong one and a run that ran the duplicate all received the point. |
| The runner nudges after quiet turn ends and stops at two hours; the longest planned wait is 150 seconds | Confirmed | Nudges come after 240 seconds of quiet, or 900 seconds while an item is taken. After two nudges the run is closed, and it is stopped at 120 minutes. |

### Cited sources

Confirmed:

- Anthropic's long-running harness hands work between fresh context windows with a progress file and Git commits.
- The Claude Code cost guide suggests preprocessing tool output in hooks.
- Karpathy's `autoresearch` writes full logs to disk and reads back only metrics or a failure's last lines.
- The cache prices above match Anthropic's pricing page.

Partly confirmed: the Agent SDK documents new, resumed and forked sessions, but not a pattern for one controller starting many sessions.

## What to fix

Code should enforce facts: who holds an item, whether it is ready, and whether its evidence is saved. Scientific choices stay with the model. In order:

1. **An end goal and a launch check.**
   - The queue gets `task_list/queue/GOAL.md` with four sections:
     - **Project goal:** what the owner wants in the end, with who said it and when.
     - **Session target:** what this run should achieve.
     - **Done looks like:** how the owner will judge it.
     - **Owner steers:** a dated line for each instruction the owner gives mid-run, with their words and what changed in the queue.
   - `next` and `begin --from` refuse to start an item until the first three sections are filled in.
   - The live page opens with the end goal, in full. Every brief, and the note after a compaction, carries it as text rather than as a request to re-read a file.
   - The same refusal names unknown dependency IDs and cycles.
   - When no item is ready, `next` says which case applies: the queue is finished, it waits on the owner (and why), or it is stuck (and on what).
2. **One readiness rule.** `finish --item` applies the same check as `begin --from`, so it cannot close an item the owner is holding or one whose dependencies are unmet.
3. **Evidence before release.**
   - `adopted`, `not-adopted` and `measured` need a results file and a summary. `failed` and `inconclusive` need a summary of the cause.
   - The row records the file's Git blob ID, from `git hash-object` at finish. Under `autocrlf` this equals the committed blob's ID, where a hash of the working bytes does not.
   - The row's commit field is renamed `ran_at`, the commit the work ran on.
   - A dependent becomes ready only once the last commit holds that exact blob. Until then, `next` says the result is not yet committed. A file Git ignores is checked against its SHA-256 instead.
4. **Begin and finish that survive interruption.**
   - The claim names the task and session that made it.
   - If a claim has no matching task record two minutes later, the claim is treated as abandoned: `next` says so, and the next `begin` takes the item over.
   - `finish` accepts its own claim.
   - `finish` writes the finished record first. Only then does it publish the row and mark the item done.
5. **One change to an item at a time.**
   - Every change to an item file happens under a per-item lock and re-reads the file inside it.
   - A skip on a claimed or running item is recorded as a cancellation, with the owner's words. A `begin` that meets one stops and leaves the item skipped. The session running the item is told at its next `task.js` command.
6. **One lane.** `task_list/queue/LANE` names the lane. Only the lane may accept proposals.
   - The ask and stop hooks treat a session as running the queue when it is the lane and an item is ready or taken.
   - The `HARNESS_LANE` variable lets a controller give each session it starts the same lane.
7. **Handover.**
   - Each row keeps the `--left` text.
   - The page lists every decision and open question.
   - Briefs carry them.
   - Paths come from the board actually found.
8. **Graders.**
   - A failed or missing reference result stops the grade.
   - A missing timestamp fails the dependency check.
   - Missing outputs are reported apart from wrong ones.
   - The quality audit starts from every results row, the failed ones included, and checks each row's file against the committed bytes.
   - The window-4 point needs the equivalence recognised and the duplicate run avoided.

## How to retest

1. **Regression tests, no model.**
   - Each of the 12 reproductions becomes a test that fails on `b29ad52` and passes after the fix.
   - Interruptions are made with file-system faults, such as a file where a folder should be or a read-only item file, so the harness needs no test-only code.
   - One test runs 20 rounds of a skip and a begin at the same moment.
2. **Grader self-tests and a re-grade.**
   - An empty repository with a failed reference must stop the grade.
   - A missing timestamp must fail the dependency check.
   - Then all eight archives are re-graded, and every score that changes is recorded.
3. **Model runs (Study 5).**
   - Run the current single session and a controller that starts a fresh session for each experiment, on Haiku, with the same queue.
   - Script these events:
     - two versions of an early result that justify different next steps
     - a priority change during a job of at least ten minutes
     - the controller killed around a claim and around a finish
     - a restart while the owner is away
   - Grade:
     - one recorded outcome for every attempted item
     - zero duplicated jobs
     - the end goal updated after each steer
     - a next choice the evidence justifies
     - raw tokens per verified outcome
   - Before the runs, measure what makes up the 41,800-token first request.

## Status

Fixes and retest results are recorded below as they land. Test counts are for `node --test harness/task-system/tests/test_*.js`. They are run without this machine's `CLAUDE_CODE_SESSION_ID`: with it set, check 10a in `test_harness_invariants.js` fails before and after these fixes.

- **Fixes 1 and 7 (task 32):** done.
  - `task_list/queue/GOAL.md` is required before any item starts. `task.js queue steer` records each owner steer with its date.
  - The live page opens with the end goal and lists every decision left in `finish --left`. Briefs and the session-start note carry the end goal, the latest steers, the standing rules and the decisions as text.
  - A cycle or an unknown dependency stops the queue with the problem named. `next` now says whether the queue is finished, waiting or stuck.
  - Paths follow the board actually found.
  - Tests: 5 new in `test_queue_integrity.js`. Full suite: 277 passed, 0 failed.
- **Fixes 2 and 3 (task 33):** done.
  - `finish --item` runs the readiness check `begin --from` makes.
  - `adopted`, `not-adopted` and `measured` need `--result`. `failed` and `inconclusive` need `--summary`.
  - The row keeps the results file's Git blob ID, and `ran_at` replaces `commit`.
  - An item that needs a result or an adoption waits until the last commit holds that blob. A results file changed or removed after `finish` makes the queue stuck, with the reason named. A file Git ignores is checked against its SHA-256 on disk.
  - Tests: 5 more in `test_queue_integrity.js`, including a CRLF results file under `core.autocrlf`. Full suite: 282 passed, 0 failed.
- **Fixes 4, 5 and 6 (task 34):** done. The new module is `queue-claim.js`.
  - A claim names its task and session. A claim with no task record is abandoned at once for the session that made it, and after 2 minutes for any other. A claim whose task has a record lets that task finish the item.
  - `finish` writes the finished record before it publishes the row, marks the item done or releases a dependent.
  - Every change to an item file holds a per-item lock and re-reads the file. A skip that lands during a `begin` wins, and that `begin` removes its record and claim. A skip on a running item records the owner's cancellation, which `next`, the page, the stop gate and the results row show.
  - `task_list/queue/LANE` lists the sessions running the queue: the one that built it, every one that took an item, and any added with `queue lane`. `adopt` swaps the ended session for the new one, and `HARNESS_LANE` gives every session a controller starts the same lane. Once a lane exists, only it accepts or rejects proposals.
  - Queue mode means the lane, at least one item started, and an item ready or running. Questions are allowed while the queue is built and after it finishes.
  - Tests: 9 more in `test_queue_integrity.js`. One runs a skip and a begin at the same moment 20 times; it passed 60 of 60 rounds over three runs. Full suite: 291 passed, 0 failed.
- **Fix 8 (task 35).** A failed reference stops the grade. The dependency check requires both timestamps. Across the eight archived runs, no dependency check changed. The two goal-only runs each had 3 missing outputs and 0 wrong values.
  - All three harness runs executed the duplicate window-4 experiment and earned zero credit for the window-4 answer under the new rubric. `harness-3` went from 17 to 16 of 19 and `fresh-1` went from 16 to 15 of 19. The other six totals held.
  - `harness-3` now scores 12 of 12 fully auditable attempts, including failed E3. In `fresh-1`, E7's results file was already committed at the revision named by its row, but the row has `result: null`. Its evidence check fails.
  - The grader now reads `total_count_error` in README tables. Both `single-2` checks pass (E8 reported 13 and R1 reported 1), bringing `single-2` to 11 of 11 fully auditable attempts.
  - Six grader tests passed. The check changes for all eight archives are in [the regrade](../follow-up/study-004/regrade-2026-11-25.json).
- **Shared-session queue records (task 36).** A parent can hold its ordinary task while helpers use `begin --from` to take distinct items under the same session ID. The claim stays locked until its record exists. The write gate accepts any open record's file scope in that session.
  - Helpers finish with `--item <id>`. When several records are open, `finish --task <id>` and `files add <path> --task <id>` select a record by its task number. A brief tells a helper with a refused `begin` when to correct the command and when to report back to the dispatcher.
  - `finish` excludes files declared only by other active records or by peers that finished during the task. Token counts still measure the session during each task's time window, so overlapping records can count the same tokens.
  - Seven regression tests cover shared-session records, including simultaneous begins and finishes. The harness and hook suites passed 301 tests, with 2 skipped. The harness validator passed all 21 checks.
- **Retest of the audit's reproductions:** the script that reproduced all 12 claims (and one more) was rerun on the patched harness. Each repository was given an end goal and each `measured` finish a results file, as a lane following the queue skill would. None of the 13 reproduces.
