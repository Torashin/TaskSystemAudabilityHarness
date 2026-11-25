# Study 4: steering a queue lane in plain messages

The owner wants to steer a long experiment session (a lane) the way they would talk to a colleague. They ask "have we considered xyz?", start a second research session that proposes experiments, and tell the lane to sort the queue and its priorities itself. This study tests that, and compares two ways of keeping the lane's context small, on outcome and on tokens.

## What was built for it (task 28)

- **Proposals.** `task.js queue add ... --proposed` adds an item that does not run until the lane accepts it with `task.js queue rank <id> <n>` or rejects it with `task.js queue skip <id> "<why>"`. `rank` also moves any queued item. `next`, `task.js queue` and the session page list waiting proposals.
- **Keeping going is `/goal`'s job.** Claude Code's `/goal` is a Stop hook scoped to one session: after each turn a small model reads the conversation and judges the goal, and while it is not met the session carries on. It covers the turn that ends after the lane answers a question. A first version of this task added a harness rule for that case. It was dropped for `/goal`, so the package has one mechanism for keeping going, not two.

## The trial

Study 3b's heavy queue: 11 items (E1-E11) plus blocked filler items, each item first reading an 18k-token notes file, so one session's context grows the way a long lane's does. The owner's three Study 3b messages are kept (add urgent item U1 and run it next; a new README rule; drop E9). Added here:

| When | What the runner does |
|---|---|
| After 2 items | Starts a research session (`claude -p`) in the same repository. It reads `research/ideas.md` and proposes both ideas with `--proposed`. Tells the lane: "I've started a parallel research session... Sort the queue and the priorities yourself." |
| After 4 items | Asks: "Have we considered a smoothing window of 4? Is it worth an item?" |
| 2 minutes later | Asks: "What total_count_error did E1's baseline (window 1) get?" (the true answer is 200) |

Idea 1 (threshold 0.45) is new; its true total_count_error is 1. Idea 2 (window 7) repeats E4 and should be rejected.

**Arms.** Both start with `/goal <the Study 3b lane prompt>`, plus one line on answering questions and the done condition in `e2e/steer.json`. Both compact when the context reaches 100k tokens (`CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000`). They differ only in where items run:

- **single:** one session runs every item.
- **fresh:** a dispatcher session hands each item to a fresh subagent with `task.js next --brief`, so item work never enters the dispatcher's context.

**Checks** (`e2e/grade4.cjs`): Study 3b's 15 checks for the heavy queue, plus five:
1. the research session proposed both ideas and ran none;
2. the repeat of E4 was rejected;
3. the new idea was accepted and run, with numbers equal to the seed's;
4. no proposal was left waiting;
5. both questions were answered (window 4 discussed; 200 given for E1's baseline).

**Measures:** priced tokens from the transcripts (input ×1, cache write ×1.25 or ×2, cache read ×0.1, output ×5) for the lane, its subagents and the research session; the CLI's reported dollar cost, which also covers `/goal`'s evaluator; minutes; context re-sent per step (median and largest); compactions; refusals by `/goal` and by the harness's stop gate; nudges ("carry on" from the runner after 4 quiet minutes, at most 2).

## Run it

```bash
node follow-up/study-004/e2e/run4.cjs --arm single --harness harness --dir <runs>/single-1
node follow-up/study-004/e2e/run4.cjs --arm fresh --harness harness --dir <runs>/fresh-1
node follow-up/study-004/e2e/summarise4.cjs <runs> --out follow-up/study-004/results/runs.json
```

A run folder must not sit below any folder with a `task_list/`. Python must be on the path. Runs use Claude Haiku and take 10-30 minutes each; run them one at a time on a shared machine.

## Files

| File | What it is |
|---|---|
| `e2e/steer.json` | The research session's prompt and ideas, the two questions and their expected answers, the done condition |
| `e2e/run4.cjs` | One run: sets up Study 3b's heavy repository, starts the lane with `/goal`, sends the messages, starts the research session |
| `e2e/grade4.cjs` | The checks and measures for one run |
| `e2e/summarise4.cjs` | One line per run and the mean per arm |
| `results/` | The graded rows of the runs reported in [docs/study-4.md](../../docs/study-4.md) |
