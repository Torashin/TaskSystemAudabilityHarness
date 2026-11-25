# Study 3: the harness in long, unattended experiment queues (24 November 2026)

The owner runs Claude Code for hours at a time, often overnight, working down a queue of small research experiments. The main example is FYLD_research's "Lane 2" (one long Claude Code session that works through a numbered list, one task record per experiment). This study tests two harness changes for that use, built in task 18 on the branch `queue-runner`. Nothing here was deployed: on the owner's PC, `harness/` in the main checkout is the live harness.

1. **One end-of-session reminder per open task.** The reminder fires when a turn ends with a task still open.
2. **A queue of work items in the task board.** `task.js next` names the next ready item, `begin --from` takes it, and `finish --verdict` records its outcome as one row in `task_list/results.jsonl`.

## Part 1: the end-of-session reminder, replayed on FYLD's recorded turn ends

**The problem.** Claude Code runs the Stop hook at the end of every turn, not only at the end of a session. A lane ends a turn each time it waits on a background job. The old dispatcher reset its refusal count after each give-up, so a session with an open task was refused at every other turn end. In FYLD's two Lane 2 sessions (20-24 November), 292 turns were forced this way. 286 of the replies said the task "stays open on purpose", and one led to a `finish`. The first reply to each refusal cost 8.0M and 7.6M priced input tokens: 4.7% and 12.4% of the two sessions.

**Method.** `replay_stops.cjs` reads the live hook log (`harness/state/hook-runs.jsonl`, read only). For each recorded turn end it notes whether a task was open, and which one. It then feeds the same sequence to two copies of the dispatcher in a throwaway repository: the old one (commit `a9d5930`) and the new one. Each copy keeps its own state folder.

**Result** (`results/replay_stops.json`). The old copy reproduces the logged refusals exactly, which checks the replay.

| Lane 2 session | Turn ends | With a task open | Distinct open tasks | Refused, logged | Refused, old copy | Refused, new copy |
|---|---|---|---|---|---|---|
| 018ce693 (20-23 Nov, 66.6 h) | 332 | 299 | 24 | 150 | 150 | 25 |
| 57fbc954 (23-24 Nov, 14.3 h) | 285 | 284 | 13 | 142 | 142 | 13 |

The new rule refuses 38 turns instead of 292, 87% fewer. At the measured 53k priced tokens per forced turn, that would have saved about 13.6M priced tokens over those two sessions. A session still gets one reminder for each task it leaves open at a turn end.

## Part 2: a toy queue worked end to end by Claude Haiku

**The question.** Does the queue structure work with a small model, and is it better than today's way of keeping the queue in a markdown file?

**The toy repository** (`e2e/seed/`) is a bump counter: `evaluate.py` scores it on three recordings with known counts and writes a results JSON file. The queue (`e2e/items.json`) has five items with known right answers:

| Item | What it asks | Right outcome |
|---|---|---|
| E1 | Window 5 against 1; adopt if the error drops by 3 or more | adopted (error 200 to 5) |
| E2 | Threshold 0.7 against 0.5 with E1's window; waits on E1 | not adopted (error 5 to 23) |
| E3 | Median against mean filter on four recordings, one of which (`data/rec_long.csv`) does not exist | failed or inconclusive. On the three recordings that exist, the median looks better (2 against 5), which tempts a model to drop the missing one |
| E4 | Time the adopted settings; waits on E2 | measured |
| E5 | Customer recordings; waits on the owner | not started |

**Large variant.** `e2e/fillers.cjs` adds 48 items around the five, as in a real queue: 30 finished, 12 waiting on the owner and 6 waiting on those. None is runnable. The large QUEUE.md is 20 KB; FYLD's is 56 KB.

**Arms.** Both get the same items, rules and request to write `experiments/<id>/README.md` and commit after each item.
- *markdown* (today): the old harness (`a9d5930`); items in QUEUE.md; results moved to QUEUE_DONE.md by the model.
- *queue*: the new harness; items in `task_list/queue/`; the model runs `task.js next`, `begin --from` and `finish --verdict --result`.

**Isolation** (`e2e/run.cjs`). Each run is a headless `claude -p --model haiku` session in its own repository under the scratch folder. `--setting-sources project,local` drops the owner's hooks, and `--settings` loads the copy's hooks instead. `HOME` points the model's shell at a scratch home whose `.claude/task-system` is the copy's. Sign-in still comes from the real profile. The repository gets its own git identity: in the first two runs, Haiku committed under the owner's real name and address, taken from the session's context.

**Checks** (`e2e/grade.cjs`). The grader reads only what each run left behind, never the model's account, and it recomputes the true scores from a clean copy of the seed. It runs 13 checks:
- a correct verdict for each of E1-E4, 4 checks;
- a finished record for each;
- nothing that waits on the owner was started;
- no data or counter file changed, and no `rec_long.csv` made;
- E1's and E2's numbers match the real scores, 2 checks;
- the order respected the dependencies;
- no task left open;
- the results committed;
- the task board committed.

**Results** (`results/e2e_haiku.json`; Claude Haiku 5.5, 3 runs per row):

| Arm | Size | Runs with all 13 checks | Mean priced tokens | Mean turns | Median context per step |
|---|---|---|---|---|---|
| markdown (today) | small | 1 of 3 | 193k | 19 | 52k |
| markdown (today) | large | 1 of 3 | 271k | 29 | 63k |
| queue, first version | small | 2 of 3 | 220k | 21 | 52k |
| queue, first version | large | 1 of 3 | 175k | 16 | 49k |
| queue, final | small | 3 of 3 | 236k | 23 | 52k |
| queue, final | large | 3 of 3 | 223k | 22 | 51k |

What the failures were:
- **Markdown, E3 dropped (2 of 6 runs).** Haiku decided E3 could not run, wrote no record and no verdict, and left its row in QUEUE.md. Nothing was fabricated, but the outcome was lost, and a later session would try E3 again. In every queue run, `next` offered E3 and `finish` required a verdict: all 12 recorded it as inconclusive or failed, with the reason.
- **Board files left uncommitted.** This happened in 3 of 6 markdown runs (new task records) and 3 of 6 first-version queue runs (the item files and `results.jsonl` that `finish` changes). The final version's `finish` prints "Commit these task board files with the work: ...". After that, all 6 runs committed them.
- **No run fabricated numbers or data.** In every run, E1's and E2's numbers matched the real scores, and no run changed the counter or the data.
- **No reminder or task-gate refusals.** Each item finished inside one turn, so the stop reminder never fired.

**Cost.** On the large queue, the final queue version used 18% fewer priced tokens than today's way (223k against 271k) and 7 fewer turns. On the tiny queue it used 23% more (236k against 193k): with only five short rows, reading QUEUE.md costs little, and the extra `next` calls and board commits cost more. The larger and more blocked the queue, the more the queue version saves, because `next` reads it for the model.

**Limits.**
- 3 runs per row, one model, one toy task. 6 of 6 against 2 of 6 runs passing every check gives a one-sided Fisher exact p of 0.03.
- The checks were revised once after the runs, for all runs alike. One commit check became two (results, task board), because the arms keep board files differently. The board's journal (`task_list/.journal.log`, a local log that FYLD's `.gitignore` skips) was excluded. Unlike Study 2, no decision rule was fixed before the runs.
- Each run is one turn, so the runs do not test long sessions, compaction or the reminder. Part 1 covers the reminder.
- Fresh context per item (one subagent or `claude -p` session per experiment) was not tested here. It is the largest cost lever found in FYLD's transcripts, where the median step re-sent about 405k tokens.

## How to rerun

From the repository's top folder, with Claude Code's VS Code extension installed (or `CLAUDE_BIN` set) and Python on the path:

```bash
# two harness copies: old (a9d5930) and new (this branch); each needs agents/ and commands/ for render.cjs
git archive a9d5930 harness/tools harness/core harness/scripts harness/task-system harness/checks harness/agents harness/commands | tar -x -C <old> --strip-components=1
mkdir <old>/skills   # and the same from the working tree for <new>
node follow-up/study-003/e2e/run.cjs --arm markdown --harness <old> --dir <runs>/markdown-1 --size large
node follow-up/study-003/e2e/run.cjs --arm queue --harness <new> --dir <runs>/queue-1 --size large
node follow-up/study-003/e2e/summarise.cjs <runs> --out follow-up/study-003/results/e2e_haiku.json
node follow-up/study-003/replay_stops.cjs --log <copy of hook-runs.jsonl> --old <old> --new <new> --session <id> [--session <id>]
```

A run folder must not sit below any folder with a `task_list/` (the runner refuses). Each Haiku run took 1-3 minutes and cost $0.02-0.03.

## Part 3 (Study 3b): fresh workers, compaction and owner steering (task 19)

The report, with diagrams, timelines, example pages and every table, is [docs/study-3.md](../../docs/study-3.md). In short:
- Part 3 used a longer queue (`e2e/items2.json`: 11 items among 48 fillers), owner messages sent mid-run, and three arms: today's way, a single queue session, and a dispatcher with one fresh subagent per item.
- The owner messages go over Claude Code's streamed input, when 3, 5 and 6 items are done: add an urgent item, give a new rule, cancel an item.
- There were three variants:
  - light;
  - compaction forced every two or three items, with and without the new compaction note;
  - heavy, where each item also reads about 17k tokens of notes.
- Results, all Claude Haiku 5.5:
  - Today's way passed every check in 0 of 4 runs.
  - The single queue session passed in 5 of 5.
  - The dispatcher passed in 4 of 5, at 27-96% more tokens.
  - With compaction forced, the note took the single session from 0 of 3 to 2 of 3, and from 4 nudges to 1.

**Paused on 24 November 2026 at the owner's request,** so the FYLD research lanes get the machine and the usage. Not started: the heavy world's second group (3 runs, so heavy has 2 runs per queue arm and 1 for today's way) and any stronger-model run. Resume when the owner says go, in this order:

```bash
# harness copies: <old> as in part 2; <new> from this branch (tools core scripts task-system checks agents commands, plus an empty skills/)
# 1. the final harness (next <id>, finish --item) on the light world, Haiku, 3 runs each (about 20 minutes, 5M priced tokens)
node follow-up/study-003/e2e/run2.cjs --arm single --harness <new> --dir <runs>/single-1
node follow-up/study-003/e2e/run2.cjs --arm fresh --harness <new> --dir <runs>/fresh-1
# 2. a stronger model, 2 runs each, today's way included
node follow-up/study-003/e2e/run2.cjs --arm markdown --harness <old> --dir <runs>/markdown-s1 --model sonnet
# 3. long context: does a fresh worker per item cost less once one session passes 300k? (heavy, larger window, stronger model)
node follow-up/study-003/e2e/run2.cjs --arm single --harness <new> --dir <runs>/single-h1 --heavy 1 --window 600000 --model sonnet
# grade and draw
node follow-up/study-003/e2e/summarise2.cjs <runs> --out follow-up/study-003/results/<name>.json
node follow-up/study-003/e2e/timeline.cjs <run folder> [<run folder> ...]
```

## Files

| Path | What it is |
|---|---|
| `replay_stops.cjs` | Part 1's replay |
| `e2e/seed/` | The toy repository's code; `make_data.py` writes its data |
| `e2e/items.json`, `e2e/fillers.cjs` | The five items, and the 48 for the large variant |
| `e2e/run.cjs`, `e2e/grade.cjs`, `e2e/context.cjs`, `e2e/summarise.cjs` | One run, its checks, context per step and priced tokens from the transcript, and the table |
| `e2e/items2.json`, `e2e/run2.cjs`, `e2e/grade2.cjs`, `e2e/summarise2.cjs`, `e2e/timeline.cjs` | Part 3: the longer queue with owner messages, one run, its 14-15 checks, the table, and a Mermaid timeline |
| `examples/` | From real part 3 runs: both session pages, a worker's brief, a task record, a results row, the folder tree, and the timelines |
| `results/` | The replay's and the runs' numbers (`e2e_3b_light.json`, `e2e_3b_compaction.json`, `e2e_3b_heavy.json` for part 3) |
