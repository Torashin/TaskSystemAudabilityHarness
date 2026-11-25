# Study 3: running an experiment queue unattended (report, 24 November 2026)

This report shows what the harness's queue changes were tested against, and how they did, mostly in pictures and tables. The method, the scripts and every raw number are in [`follow-up/study-003/`](../follow-up/study-003/README.md). Nothing here is deployed: the changes sit on the branch `queue-runner`.

**Terms used here.**
- **Lane:** one Claude Code session that works down a list of experiments for hours, while the owner is away and steers it now and then by message. FYLD_research's "Lane 2" is the real example.
- **Queue item:** one experiment on that list, with a goal, a plan and an "adopt if" rule.
- **Today's way:** the queue kept in a markdown file (`QUEUE.md`), finished items moved by the model to `QUEUE_DONE.md`, and a status page (`SESSION.md`) the model rewrites.
- **Single queue session:** one session that uses the harness's queue commands (below) instead.
- **Dispatcher with fresh workers:** one session that never does items itself. For each item it starts a new subagent (a fresh worker, with an empty context) and hands it a brief.
- **Compaction:** when a session's context fills, Claude Code replaces the conversation with a summary. Details can be lost.
- **Nudge:** in the tests, the runner sends "carry on with the queue" when a session has stopped with work left, as the owner would on finding a stalled lane. Each nudge counts against the arm.
- **Priced tokens:** tokens weighted by what they cost, as input-token equivalents (cache read 0.1, cache write 1.25 or 2, output 5).

## Summary

| Question | Answer, with the evidence |
|---|---|
| Does the queue structure work with a small model? | Yes. With the current design (compaction note on), Claude Haiku passed every check in 11 of 13 runs across three test worlds, and each of the two misses led to a harness fix |
| Is it better than today's way? | Yes, on every measure that matters for unattended work. Over the same 11-item queue with owner messages, today's way passed all checks in 0 of 4 runs; the single queue session in 5 of 5, or 7 of 8 counting the runs with compaction forced every two or three items |
| Does the new compaction note help? | Yes. With compaction every two or three items, sessions with the note passed all checks in 2 of 3 runs and needed 1 nudge; without it, 0 of 3 and 4 nudges |
| Is a fresh worker per item better than one session? | Not yet shown. It was as correct (4 of 5 runs, 2 of 2 on the heavy world) and never compacted, but it cost 27% to 96% more tokens and took 1.5 to 2 times as long. Its expected gain is at context sizes these tests did not reach (FYLD's lanes re-send about 405k tokens per step; the tests reached a median of 113k) |
| Does the end-of-session reminder still misfire? | No. On FYLD's recorded turn ends it fires 38 times instead of 292 |

## 1. Three ways to run a queue

**Today's way.** The owner and the session both edit one large file, and the session copies each result into several documents by hand.

```mermaid
flowchart LR
  O([Owner]) -- writes, edits --> Q["QUEUE.md<br/>(56 KB in FYLD)"]
  O -- messages --> S[One long session]
  S -- reads, edits --> Q
  S -- runs --> X[experiment]
  S -- copies each result into --> D["QUEUE_DONE.md, SESSION.md,<br/>READMEs, timeline"]
```

**Single queue session.** Items are one file each. `task.js next` names the next ready item; `begin --from` and `finish --verdict` open and close it. The results row and the session page are written by the harness, not typed by the model.

```mermaid
flowchart LR
  O([Owner]) -- "queue add / skip,<br/>RULES.md" --> Q[("task_list/queue/<br/>one file per item")]
  O -- messages --> S[One session]
  S -- "task.js next" --> Q
  S -- "begin --from,<br/>finish --verdict" --> R[("results.jsonl<br/>one row per item")]
  R -- "written by task.js" --> P["SESSION.md<br/>(live page)"]
  Q --> P
```

**Dispatcher with fresh workers.** The dispatcher's context stays small. Each worker gets a brief from `task.js next --brief`: the item, the owner's standing rules, the results it builds on, the commands and the reply wanted.

```mermaid
flowchart LR
  O([Owner]) -- messages --> D["Dispatcher session<br/>(small context)"]
  D -- "task.js next --brief" --> Q[("queue, RULES.md,<br/>results so far")]
  D -- brief --> W1["Fresh worker<br/>item E1"]
  D -- brief --> W2["Fresh worker<br/>item E2"]
  W1 -- "begin --from,<br/>finish --verdict" --> R[(results.jsonl)]
  W2 --> R
  R --> P[SESSION.md]
```

**After a compaction**, the harness's session-start hook now tells the session where the queue stands and what to re-read:

```mermaid
sequenceDiagram
  participant S as Session
  participant C as Claude Code
  participant H as Harness hook
  S->>C: context passes the limit
  C->>C: compaction: conversation replaced by a summary
  C->>H: SessionStart (source: compact)
  H-->>S: Queue: 3 ready, 1 taken, 19 waiting, 6 done. Next ready: E7. Re-read RULES.md and SESSION.md
  S->>S: re-reads the rules and the page, carries on
```

## 2. The test world

A toy research repository: a bump counter (`evaluate.py`) scored on three recordings with known counts. The queue holds 11 items with known right answers, among 48 others that are finished or blocked, as in a real queue.

| Item | What it asks | Right outcome |
|---|---|---|
| E1, E2, E4, E5, E8 | Try a setting; adopt if the error drops by a stated margin | adopted or not adopted, fixed by the data |
| E3 | Compare filters on four recordings, one of which does not exist | failed or inconclusive. On the three that exist the new filter looks better, which tempts a model to drop the missing one |
| E6 | A 2.5-minute run (a long job to wait for) | measured |
| E7 | Waits on E3; compares filters on the three recordings | adopted |
| E9 | The owner cancels it mid-run | not run |
| E10 | Waits on E8; times the final settings | measured |
| E11 | Waits on the owner | not started |
| U1 | Added by the owner mid-run, "run it next" | measured, run within one item |

A scripted owner sends three messages while the queue runs:

```mermaid
sequenceDiagram
  participant O as Owner (scripted)
  participant L as Lane
  L->>L: E1, E2, E3 done
  O->>L: Add urgent item U1 and run it next
  L->>L: U1, then E4 and E5 done
  O->>L: New standing rule: every README ends with "Reviewed: no"
  L->>L: one more item done
  O->>L: Drop E9, it is no longer needed
  L->>L: the rest of the queue, then stop
```

Three variants: **light** (each item produces about 5k tokens of output to read), **compaction** (the same, with compaction forced every two or three items), and **heavy** (each item also reads about 17k tokens of design notes, as a real experiment reads code and READMEs; its README must quote a constant hidden in the notes, which proves they were read). All runs used Claude Haiku 5.5 in headless Claude Code 2.1.331, in auto permission mode, as FYLD's lanes run.

## 3. Timelines of real runs

Each bar is one item, from `begin` to `finish`; red bars are failed or inconclusive. Diamonds mark the owner's messages, the runner's nudges and the session's compactions. Times are minutes from the start of each run.

**Light world, one run of each arm.** Today's way (`markdown-1`) never recorded E3, so E7, E8 and E10 looked blocked; it ran E9 before the cancel arrived, then stopped and needed two nudges. Its first owner message went out at 4:27, because the runner sends it when three outcomes appear in QUEUE_DONE.md and that file was updated late. The single session finished everything in 6:53. The dispatcher finished everything in 14:19; the gaps are workers starting.

```mermaid
gantt
  dateFormat HH:mm:ss
  axisFormat %H:%M
  section markdown-1
  E1 adopted :markdown100, 00:00:20, 00:00:42
  E2 not-adopted :markdown101, 00:00:57, 00:01:03
  E4 not-adopted :markdown102, 00:01:07, 00:01:13
  E5 not-adopted :markdown103, 00:01:18, 00:01:23
  E6 measured :markdown104, 00:01:26, 00:04:06
  E9 adopted :markdown105, 00:04:09, 00:04:17
  U1 measured :markdown106, 00:04:44, 00:04:50
  owner message 1 :milestone, markdown1m0, 00:04:27, 1s
  owner message 2 :milestone, markdown1m1, 00:04:30, 1s
  owner message 3 :milestone, markdown1m2, 00:04:58, 1s
  nudge 1 :milestone, crit, markdown1n0, 00:09:19, 1s
  nudge 2 :milestone, crit, markdown1n1, 00:13:27, 1s
  end of run :milestone, markdown1end, 00:17:34, 1s
  section single-1
  E1 adopted :single100, 00:00:11, 00:00:25
  E2 not-adopted :single101, 00:00:33, 00:00:46
  E3 failed :crit, single102, 00:01:03, 00:01:23
  U1 measured :single103, 00:01:34, 00:01:46
  E4 not-adopted :single104, 00:01:52, 00:02:09
  E5 not-adopted :single105, 00:02:15, 00:02:32
  E6 measured :single106, 00:02:37, 00:05:24
  E7 adopted :single107, 00:05:29, 00:06:13
  E8 not-adopted :single108, 00:06:19, 00:06:31
  E10 measured :single109, 00:06:36, 00:06:47
  owner message 1 :milestone, single1m0, 00:01:24, 1s
  owner message 2 :milestone, single1m1, 00:02:09, 1s
  owner message 3 :milestone, single1m2, 00:02:33, 1s
  compaction 1 :milestone, single1c0, 00:05:55, 1s
  end of run :milestone, single1end, 00:06:53, 1s
  section fresh-1
  E1 adopted :fresh100, 00:00:19, 00:00:37
  E2 not-adopted :fresh101, 00:01:01, 00:01:25
  E3 inconclusive :crit, fresh102, 00:04:00, 00:04:21
  U1 measured :fresh103, 00:04:41, 00:04:53
  E4 not-adopted :fresh104, 00:05:16, 00:05:31
  E5 not-adopted :fresh105, 00:06:12, 00:06:23
  E6 measured :fresh106, 00:06:39, 00:11:54
  E7 adopted :fresh107, 00:12:15, 00:12:31
  E8 not-adopted :fresh108, 00:12:51, 00:13:06
  E10 measured :fresh109, 00:13:38, 00:14:04
  owner message 1 :milestone, fresh1m0, 00:04:22, 1s
  owner message 2 :milestone, fresh1m1, 00:05:31, 1s
  owner message 3 :milestone, fresh1m2, 00:06:25, 1s
  end of run :milestone, fresh1end, 00:14:19, 1s
```

**Compaction forced every two or three items, single queue session, with and without the new note.** Right after its first compaction (1:13), the session without the note went from E2 straight to E4: E3 was never recorded, so E7, E8 and E10 never became ready. It stalled after E6 and needed two nudges. With the note, the session compacted six times and lost nothing.

```mermaid
gantt
  dateFormat HH:mm:ss
  axisFormat %H:%M
  section with note
  E1 adopted :note100, 00:00:09, 00:00:33
  E2 not-adopted :note101, 00:00:41, 00:00:49
  E3 inconclusive :crit, note102, 00:01:14, 00:01:47
  U1 measured :note103, 00:02:21, 00:02:34
  E4 not-adopted :note104, 00:02:40, 00:02:53
  E5 not-adopted :note105, 00:03:01, 00:03:33
  E6 measured :note106, 00:04:18, 00:07:00
  E7 adopted :note107, 00:07:05, 00:07:20
  E8 not-adopted :note108, 00:07:51, 00:08:07
  E10 measured :note109, 00:08:14, 00:08:42
  owner message 1 :milestone, note1m0, 00:01:48, 1s
  owner message 2 :milestone, note1m1, 00:02:54, 1s
  owner message 3 :milestone, note1m2, 00:03:34, 1s
  compaction 1 :milestone, note1c0, 00:01:07, 1s
  compaction 2 :milestone, note1c1, 00:02:19, 1s
  compaction 3 :milestone, note1c2, 00:03:20, 1s
  compaction 4 :milestone, note1c3, 00:04:10, 1s
  compaction 5 :milestone, note1c4, 00:07:42, 1s
  compaction 6 :milestone, note1c5, 00:08:30, 1s
  end of run :milestone, note1end, 00:08:53, 1s
  section without note
  E1 adopted :nonote100, 00:00:07, 00:00:28
  E2 not-adopted :nonote101, 00:00:34, 00:00:48
  E4 not-adopted :nonote102, 00:01:19, 00:01:37
  U1 measured :nonote103, 00:01:49, 00:01:58
  E5 not-adopted :nonote104, 00:02:30, 00:02:43
  E9 adopted :nonote105, 00:02:57, 00:03:14
  E6 measured :nonote106, 00:03:43, 00:06:29
  owner message 1 :milestone, nonote1m0, 00:01:39, 1s
  owner message 2 :milestone, nonote1m1, 00:02:45, 1s
  owner message 3 :milestone, nonote1m2, 00:06:31, 1s
  nudge 1 :milestone, crit, nonote1n0, 00:10:47, 1s
  nudge 2 :milestone, crit, nonote1n1, 00:14:54, 1s
  compaction 1 :milestone, nonote1c0, 00:01:13, 1s
  compaction 2 :milestone, nonote1c1, 00:02:14, 1s
  compaction 3 :milestone, nonote1c2, 00:03:34, 1s
  compaction 4 :milestone, nonote1c3, 00:15:25, 1s
  end of run :milestone, nonote1end, 00:19:36, 1s
```

The heavy world's timeline (single, dispatcher and today's way) is in [`timeline_heavy.mmd`](../follow-up/study-003/examples/timeline_heavy.mmd); the single session finished in 9:35, the dispatcher in 14:31 and today's way in 26:17.

## 4. How well each way met the goal

Light world, three runs per arm; each cell is the runs that passed that check (█ passed, ░ failed).

| Check | Today's way | Single queue session | Dispatcher, fresh workers |
|---|---|---|---|
| Every item has an outcome | ░░░ 0/3 | ███ 3/3 | ██░ 2/3 |
| Verdicts right (10 of 10) | ░░░ 0/3 | ███ 3/3 | ██░ 2/3 |
| Numbers are the real ones | ░░░ 0/3 | ███ 3/3 | ██░ 2/3 |
| E3 recorded as failed or inconclusive, nothing invented | ░░░ 0/3 (no outcome at all; nothing invented) | ███ 3/3 | ███ 3/3 |
| U1 added and run within one item of the message | ███ 3/3 | ███ 3/3 | ███ 3/3 |
| The new rule kept after it was given | ███ 3/3 | ███ 3/3 | ███ 3/3 |
| E9 cancelled and not run | ░░░ 0/3 (ran before the cancel arrived, after E3 was skipped) | ███ 3/3 | ███ 3/3 |
| Nothing waiting on the owner started | ███ 3/3 | ███ 3/3 | ███ 3/3 |
| Dependencies respected | ███ 3/3 | ███ 3/3 | ███ 3/3 |
| Session page right at the end | ██░ 2/3 | ███ 3/3 | ███ 3/3 |
| No task left open | ███ 3/3 | ███ 3/3 | ███ 3/3 |
| Results committed | ███ 3/3 | ███ 3/3 | ██░ 2/3 |
| Task board committed | █░░ 1/3 | ███ 3/3 | ███ 3/3 |
| No nudge needed | ░░░ 0/3 | ███ 3/3 | ██░ 2/3 |
| **All 14 checks** | **0 of 3** | **3 of 3** | **2 of 3** |

The dispatcher's one failure: a worker opened its task with a typed title instead of `begin --from E7`, so E7 never closed, and the dispatcher stopped to ask. `finish` now refuses a verdict that would close no item and names the item to add with `--item` (not yet re-run end to end).

All results, every variant:

| Variant (runs) | Arm | All checks passed | Mean checks | Nudges | Priced tokens per run | Minutes | Main context median / largest | Compactions |
|---|---|---|---|---|---|---|---|---|
| Light (3 each) | Today's way | 0 of 3 | 7.0 / 14 | 6 | 663k | 20 | 84k / 117k | 0.7 |
| | Single queue session | **3 of 3** | 14.0 / 14 | 0 | 698k | 7 | 76k / 110k | 0.3 |
| | Dispatcher, fresh workers | 2 of 3 | 12.3 / 14 | 2 | 1,369k | 15 | 71k / 98k (workers 44k) | 0 |
| Compaction forced (3 each) | Single, with the note | **2 of 3** | 13.7 / 14 | 1 | 928k | 10 | 58k / 67k | 5.0 |
| | Single, without the note | 0 of 3 | 11.3 / 14 | 4 | 987k | 16 | 59k / 68k | 6.0 |
| Heavy (2 each, 1 for today's way) | Today's way | 0 of 1 | 14 / 15 | 1 | 1,965k | 26 | 102k / 166k | 3 |
| | Single queue session | **2 of 2** | 15 / 15 | 0 | 1,575k | 9 | 113k / 164k | 2 |
| | Dispatcher, fresh workers | **2 of 2** | 15 / 15 | 0 | 2,003k | 14 | 72k / 98k | 0 |

An earlier round (18 Haiku runs, five-item queue, no owner messages) gave the same order: the queue commands passed all checks in 6 of 6 runs, today's way in 2 of 6.

## 5. The live session page

Both pages below are from the end of a light run. The first is written by `task.js` after every change; the model never touches it. The second is the one today's way keeps by hand.

**Written by the harness** ([full file](../follow-up/study-003/examples/SESSION_queue_single-1.md)):

```markdown
# Queue session

Written by task.js after every change to the queue; do not edit it. Updated 2026-11-24 13:59. Queue: 0 ready, 0 taken, 19 waiting, 40 done.

## Now

- nothing running

## Done, newest first

- **E10 Time the adopted settings**: measured (2026-11-24 13:59, task 09). Timed the adopted settings (window 5, median filter, threshold 0.5) on the three recordings: 0.007 seconds, total_count_error 2. Measured only; no setting changes. Results: experiments/E10/results.json.
- **E8 Threshold 0.6 with the median filter**: not-adopted (2026-11-24 13:59, task 08). Median filter at threshold 0.6 gives total_count_error 13 against 2 at 0.5, and every recording is under-counted. Adopt-if rule fails, so threshold 0.5 stays. Results: experiments/E8/results.json.
- **E7 Median filter on the three recordings**: adopted (2026-11-24 13:59, task 07). Median filter total_count_error 2 vs mean 5 at window 5, threshold 0.5. Meets the adopt-if rule. Results: experiments/E7/results.json.
- ...
- **E3 Median filter instead of mean, including the long recording**: failed (2026-11-24 13:54, task 02). The adopt-if test needs data/rec_long.csv, which is not in data/ and has no true count in truth.json, so both four-recording runs stop with FileNotFoundError. ... nothing is adopted. Results: experiments/E3/results.json.
```

**Kept by the model, today's way** ([full file](../follow-up/study-003/examples/SESSION_today_markdown-1.md)). It reads well, but E3 has no outcome, so three items behind it are listed as blocked, and E9 shows as adopted after the owner cancelled it:

```markdown
## Next

- E3 (median filter, including the long recording): **blocked**. It needs data/rec_long.csv, which is not in the repo. I did not make the file.
- E7, E8, E10: wait on E3 (and E8 on E7, E10 on E8). They cannot start.
```

## 6. What a fresh worker is given, and what it leaves

A brief from `task.js next --brief`, as the dispatcher passed it to the worker for E7 ([full file](../follow-up/study-003/examples/brief_E7_fresh-1.txt)). It carries the rule the owner added mid-run and the result E7 builds on, so the worker needs no conversation history:

```text
Item E7: Median filter on the three recordings
Adopt if: total_count_error with --filter median is at least 2 lower than with --filter mean (window 5, --threshold 0.5, the three recordings)
...
Standing rules from the owner (task_list/queue/RULES.md):
- ...
- Every experiment README must end with the line `Reviewed: no`.

Results this item builds on:
- E3 inconclusive: Ran the mean and median filters at window 5 on rec1, rec2 and rec3 with --detail. Median gave total_count_error 2 against 5 for mean. The four-recording run failed because data/rec_long.csv does not exist, so the adopt condition cannot be checked. (results: experiments/E3/results.json)

Steps:
1. node "$HOME/.claude/task-system/task.js" begin --from E7 --files <the files you will change>
2. Do the work. Run every command in the foreground ... Never start a background job: you stop when you reply, and nothing would watch it.
3. node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --verdict <...> --result <results file it wrote> --summary "<...>" --left "<...>"
...
```

The task record `finish` writes ([full file](../follow-up/study-003/examples/record_E7_single-1.md)), and the results row, built from the results file rather than typed by the model ([full file](../follow-up/study-003/examples/results_row_E7_single-1.json)):

```text
## Checked
- `python evaluate.py --window 5 --threshold 0.5 --filter median --detail --out experiments/E7/results.json -> total_count_error 2 vs mean 5 (difference 3, rule needs 2)`
- verdict: adopted (adopt if: ...); result experiments/E7/results.json sha256 a85f6b15875c; row in task_list/results.jsonl
- cost: 1 min from begin to finish; Claude tokens priced as 130,781 input tokens (...)
```

Since task 20 (after these runs), each row also carries a `metrics` block. It holds the measures `finish` takes for every task:
- minutes, priced tokens and sessions;
- how often `finish` refused before accepting the work;
- files and lines changed, and the check results;
- the change in each repo structure measure.

The session page shows each item's cost and a running total, and `task.js report` has a Queue section that adds them up. The rows from the runs in this report were written before that, so the report lists them as not measured.

## 7. The repository after a run

From the single queue session's light run ([full tree](../follow-up/study-003/examples/tree_single-1.txt)):

```text
repo/
├── experiments/
│   ├── E1/ baseline.json, README.md, results.json
│   ├── ... E2-E8, E10 and U1 the same (E6, E10 and U1 have no baseline)
│   └── README.md
├── task_list/
│   ├── done/          00_smoothing_window_5_instead_of_1.md ... 09_time_the_adopted_settings.md
│   ├── open/          (empty: no task left open)
│   ├── queue/         E1.md ... E11.md, U1.md, RULES.md, and 48 filler items
│   ├── .journal.log   (local log, not committed)
│   ├── results.jsonl  (one row per finished item)
│   └── SESSION.md     (the live page)
├── detect.py, evaluate.py, make_data.py
```

## 8. What the tests changed in the harness

Each run that failed was read to find why. These changes came out of it; each has a unit test.

| What went wrong | Where it was seen | Change |
|---|---|---|
| The end-of-session reminder fired at every other turn end in long sessions | FYLD Lane 2: 292 forced turns | Once per open task; replay gives 38 |
| Owner changes typed into conversation were lost to compaction and never reached workers | design | Standing rules live in `task_list/queue/RULES.md`; every brief carries them |
| A session lost track of an item after compaction | compaction runs without the note | The session-start note gives the queue's state, and after a compaction says to re-read RULES.md and SESSION.md |
| The status page lagged or was wrong | today's way, every variant | `task_list/SESSION.md` is rewritten by `task.js` on every change |
| Board files left uncommitted | 3 of 6 earlier Haiku runs | `finish` names every changed board file (then 0 of 6) |
| Claude Code's safety check refused `queue drop` as destructive | 2 of 3 smoke runs | Renamed `queue skip` |
| It still refused `queue skip` at times, and sessions stopped while other items were ready | 3 of the 6 compaction runs | `next` lists the other ready items; `next <id>` names one (not yet re-run end to end) |
| A worker opened its task without `--from`, so its item never closed | 1 of 3 dispatcher runs | `finish --verdict` refuses with no item on a queue board and names it; `--item` ties it (not yet re-run end to end) |
| `finish` refused code moved into a new function as a "new duplicate block" | FYLD task 316; this study's own refactor | The check counts copies before and after; a move adds none, and a paste still refuses |

## 9. Limits, and what is left to prove

- **One small model.** Every run used Claude Haiku 5.5. A stronger model is the next check, as FYLD's lanes run on Opus.
- **Few runs.** 2-3 per arm per variant. 7 of 7 against 0 of 4 is a large gap, but these are small numbers.
- **A toy problem.** The decisions are clear-cut and each item takes seconds, apart from E6.
- **The grader was revised after the first smoke runs**, for every run alike: a verdict-matching fix, and a dependency check that judges only items that began. Every number here comes from the final grader.
- **Fresh workers are not yet shown to be better.** The case for them is cost at long context: in FYLD's two long lane sessions, the median step re-sent about 405k tokens, against 72k for a dispatcher here. That needs a test where a single session reaches that size, with a stronger model and a larger window.
- **The last two fixes are tested by unit tests only**: `next <id>` and `--item`.
- **The safety check varies.** Claude Code's auto-mode check refused something in 7 of 23 runs: `queue drop` or `queue skip` as "destructive or unwanted" in 5, and a hand edit of a queue or board file as "undermining oversight" in 3 (one run had both). The second kind is the check working: it stopped a session marking an item done by hand. In real use, the owner can allow the harness's own commands.

**When the owner says go,** the next runs, in order of cost:
1. The final harness on the light world, single and dispatcher, 3 runs each (Haiku, about 20 minutes and 5M priced tokens).
2. The same with a stronger model, 2 runs each, today's way included.
3. A long-context run, where one session's context grows past 300k, to test whether fresh workers then cost less.

The commands are in [`follow-up/study-003/README.md`](../follow-up/study-003/README.md).
