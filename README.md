# Task-record harness for Claude Code and Codex

This harness makes Claude Code and Codex write a short record of each piece of coding work, and holds them to two limits while they code. Someone who reads only your repository can then see what was asked, what changed and how it was checked.

This repository holds the harness (in [`harness/`](harness/)) and the studies that measured it.

The live `dev` harness on this PC uses the code at `5ac2717` (27 November 2026). Start the weekend queue in a fresh session from this repository root. The owner will review the run before merging `dev` into `main`. [Current comparison](docs/current-harness-comparison.md). [Weekend release check](PLAN.md#weekend-release-check)

## What it does

- Each piece of work gets a task record. The assistant runs `task.js begin` to write the Goal and Plan, then `task.js finish` to write Files, Checked and Left over. Records go in `task_list/` at the top of your repository, in `open/` and then `done/`. A one-file change needs no record.
- From the second code file in a session, an edit to a file the open task does not list is refused. No code file may grow past 800 lines.
- `finish` reports new duplicate blocks (6 or more repeated lines), complexity, dead code, and stock AI-sounding phrases in the record and changed docs. It refuses to finish only on a new duplicate block or on a file over 800 lines that grew.
- `finish` also records the task's minutes, its Claude tokens priced by kind, and the whole repository's structure before and after the task: file lengths, folder depth, repeated lines, imports between files and import cycles.
- `task.js report` adds these up for a repository, with what `finish` and the gates refused. See [Measure it on your own work](#measure-it-on-your-own-work).
- A new session is told about its open task, or what the last task left over. A session that ends with its task still open gets one reminder.
- Each record names the session that began it, so two sessions in one repository each work on their own task.
- `begin`, `finish` and `adopt` rewrite a list of records at the top of `task_list/README.md`, so the page people open stays current while parallel sessions work.
- A queue lets one long session work through items while the owner is away. A hold blocks new claims across restarts and takeovers. See [Run an experiment queue](#run-an-experiment-queue).

A finished record, shortened (task 27 of the harness itself):

```markdown
---
id: "27"
title: Add an uninstaller
status: done
files:
  - tools/uninstall.cjs
  - task-system/tests/test_uninstall.js
---
## Goal
node tools/uninstall.cjs removes the install's links and puts back what the install replaced, deleting nothing

## Files
- task-system/tests/test_uninstall.js (+65 -0, 65 lines)
- tools/uninstall.cjs (+40 -0, 40 lines)

## Checked
- node --test task-system/tests/*.js -> 213 passed, 0 failed (2 new in test_uninstall.js)
- new duplicate blocks: 0
- prose patterns: 0 in 178 words
```

## How it works

One source folder serves both assistants. The installer links it into `~/.claude` and `~/.codex`, so a change to the folder reaches both on their next session.

| Part | Where | What it does |
|---|---|---|
| Instructions | `core/AGENTS.md` | Task rules, record commands and a short style guide. Optional machine notes follow from `~/.agents/harness-local.md`. |
| Hooks | `core/policy.json` | `tools/dispatch.cjs` runs the edit gates, startup and recovery notes, owner updates and queue gates. Hook runs are logged in `state/hook-runs.jsonl`. |
| Task commands | `task-system/task.js` | `begin`, `finish`, `files add` (add a file to the open task), `adopt` (take over a task a finished session left open), `next` and `queue` (the experiment queue) and `report` (for you, not the assistant) |
| End-of-task checks | `checks/` | Run once by `finish`, comparing the working tree with the checkout `begin` saved. `checks/structure.cjs` measures the whole repository's structure |
| Install and uninstall | `tools/install.cjs`, `tools/uninstall.cjs` | Build each assistant's instruction file and hook settings from `core/`, then link them in |

The gates watch the assistants' edit tools. A file written by a shell command is not checked.

## Why use it

The harness was measured with Codex (gpt-6-luna, high reasoning) on six coding tasks, one run each, against the same model with no harness (Study 2, 13 October 2026):

| Measure | No harness | Harness |
|---|---|---|
| Audit score: questions a blind reviewer could answer from the repository alone (of 8) | 3.6 | 5.9 |
| Tasks fully passed | 0 of 6 | 2 of 6 |
| New duplicate blocks | 5 | 0 |
| Changed files left over 800 lines | 7 | 3 |
| Tokens, all six tasks | 11.4M | 16.2M (1.42×) |
| Minutes, all six tasks | 38 | 66 |

On one task the harness did worse: it passed 44.9% of the target tests against 72.1%. With one run per task, any single difference could be chance. The reviewer could tell which runs used the harness, because the records give it away.

An earlier, larger version (v1, with 64 KB of instructions and 42 hooks) was tested on three small tasks in Study 1. Every setup passed every graded check. V1 used a median 185% more tokens than stock, which led to the shorter v2 instructions and fewer default hooks.

Full results, methods and limits: [FINDINGS.md](FINDINGS.md).

## Install

You need:

- Windows, macOS or Linux. Every push runs the tests and a real install on all three ([`.github/workflows/harness.yml`](.github/workflows/harness.yml)).
- [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) (tested on version 22).
- Python 3, optional. `finish` uses it to score the complexity of Python files exactly; without it the score is approximate. It looks for `python3`, then `python`.
- Claude Code, Codex, or both.

Clone onto the same drive (Windows) or filesystem (macOS, Linux) as your home folder. The installer hard-links two files, and hard links cannot cross drives. These commands work in PowerShell, bash and zsh:

```bash
git clone https://github.com/jkind9/TaskSystemAudabilityHarness.git "$HOME/TaskSystemAudabilityHarness"
cd "$HOME/TaskSystemAudabilityHarness/harness"
node tools/install.cjs
```

The installer prints one line of JSON that names the backup folder. It changes these files and folders:

- It links the `skills`, `agents`, `commands`, `scripts`, `task-system` and `output-styles` folders in `~/.claude` and `~/.codex` to the harness folder.
- It links `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md` and `~/.codex/hooks.json` to files it generates.
- In `~/.claude/settings.json` it sets the hooks and two environment keys. It also picks the plain-language output style if you have none set, and turns off the everything-claude-code plugin if it is on, because the harness already runs its hooks.
- It adds one line to `~/.codex/config.toml`.
- It moves or copies everything it replaces into `~/.agents/harness-backups/<time>/` first.

Then close and reopen Claude Code and Codex. On its next start, Codex may ask you to review the new hook definitions.

Keep the cloned folder where it is. The assistants load the harness from it, so moving or deleting it breaks them. Uninstall first.

**Check it worked**, from the same folder:

```bash
node tools/validate.cjs
```

It ends with a line containing `"status":"pass"`.

**Notes for one machine.** Put notes that only fit one machine, such as where your harness repository is or which video encoder works there, in `~/.agents/harness-local.md`. Every session on that machine loads them after the harness instructions, under "Notes for this machine". The file is not part of the harness, so no other machine gets them, and a reinstall keeps them. Run `node tools/render.cjs` after changing it, or start a new session.

**Update** to a newer version:

```bash
cd "$HOME/TaskSystemAudabilityHarness/harness"
git pull
node tools/install.cjs
```

## Uninstall

```bash
cd "$HOME/TaskSystemAudabilityHarness/harness"
node tools/uninstall.cjs
```

The uninstaller deletes nothing:

- It removes the links the installer made.
- It moves the files the harness wrote, such as `settings.json` and `config.toml`, into `~/.agents/harness-backups/<time>-uninstall/`. Copy back from there any setting you added while the harness was installed.
- It puts back what the first install replaced.
- It runs once per install. A second run stops with "nothing to undo".

Close and reopen Claude Code and Codex. You can then delete the cloned folder. Codex command approvals made while the harness was installed are in `harness/rules/default.rules`, if you want to keep them.

## Measure it on your own work

From any repository with task records:

```bash
node "$HOME/.claude/task-system/task.js" report               # the last 30 days
node "$HOME/.claude/task-system/task.js" report --days 0      # everything
node "$HOME/.claude/task-system/task.js" report --history     # adds one structure measure per week, from git
```

`--json` prints the same numbers as JSON. The report reads only what is already on disk: the finished records, the board's journal, the harness's hook log and the harness folders. Sessions are not told about it, so it costs no tokens. It shows:

- **Tasks:** minutes, and Claude tokens priced as input tokens. A cache read costs a tenth of an input token, a cache write 1.25 or 2 times one, and an output token 5 times one. Raw counts mislead, because a long session is mostly cheap cache reads. A record written before pricing is priced again from Claude's transcripts, while they are still on the machine.
- **Refusals:** how often `finish` refused before accepting the work, and what the task gate, file-size gate and end-of-session reminder refused, with how many refused sessions then began a task.
- **Structure:** the repository now, and how the recorded tasks changed it. The measures are code files, lines, median and 90th-percentile file length, files over 400 and 800 lines, deepest folder level, lines in repeated 6-line blocks, imports between files and import cycles.
- **Start-up text:** the size of the instructions and of the skill, command and agent listings every Claude session starts with.

Limits: Codex keeps no transcript Node can read, so Codex tokens are not counted. Imports are found with patterns: relative JS and TS imports, and Python imports of files in the repository. An import built at run time is not seen. The report compares your tasks over time; it has no run without the harness to compare against. Study 2 in [FINDINGS.md](FINDINGS.md) has that.

### Planned: a report file that updates itself

Not built yet. Today the report runs only when someone calls it. The board page (the record list in `task_list/README.md`) is the part of a documentation watcher built so far. A documentation watcher here means something that keeps a repository's docs current while other sessions work. The board page has no background job: `task.js` rewrites it inside `begin`, `finish` and `adopt`. The report file would follow the same rules:

1. **Its own file.** `task.js finish` writes the report to `task_list/REPORT.md` in each repository, and the README links to it once. Numbers kept inside a README would clash when parallel sessions edit it, and the harness should not edit a project's README.
2. **A script writes it, not a Claude session.** The numbers already come from `report.js`. A session would spend tokens copying them and could copy them wrong. A documentation watcher should link to the file, not restate it.
3. **Prices are kept in the file.** In a repository with 44 finished tasks, the report took 26.5 seconds on 20 November 2026. Timed separately, pricing old tasks from Claude's transcripts took 23.9 seconds, reading the code files 4.8 and the structure measure 0.15. Once the file holds each task's price, each transcript is read once, ever. `finish` already reads the code files for its own checks, so if the report reuses that read, `finish` slows by about the structure measure plus writing the file. The kept prices also outlive the transcripts, which Claude Code deletes after 30 days by default.
4. **Committed, it shows the trend.** `git log -p task_list/REPORT.md` then shows tokens per task, code files, lines and import cycles over time.

## Run an experiment queue

A queue lets one long session work down a list of experiments while the owner is away. The owner steers it by message: new items, new rules, questions, or "sort the queue yourself".

The queue does the bookkeeping. Claude Code's own `/goal` keeps the session going: after each turn a small model checks the goal and, if it is not met, the session carries on. That also covers a turn that ends after the session answers one of the owner's questions.

**Start a lane** in a fresh session in the project's root. Add the items, register the worker with `task.js queue lane` and get the owner's release before taking an item. Claude Code can use a `/goal` such as:

```
/goal Work through this repository's queue one item at a time while released. Run node "$HOME/.claude/task-system/task.js" next. Use begin --from to claim an item, then finish with the verdict, result and summary. Commit the work and the board files finish lists. Follow task_list/queue/RULES.md and record owner changes once with the queue commands. If the owner asks to pause, use queue pause and finish any work already claimed. Wait for the owner's go-ahead, then run queue release. The goal is met when task.js next says no item is ready, all proposals are resolved and all finished work is committed.
```

### Queue flow

Run the commands in these diagrams through `task.js`.

#### Plan and steer

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220, "nodeSpacing": 28, "rankSpacing": 36}}}%%
flowchart TD
    accTitle: Plan and steer a queue
    Fresh([Fresh session]) --> Refresh["Refresh SESSION.md<br/>Archive closed items<br/>Keep pending items and active claims"]
    Plan["queue goal<br/>Project goal, session target<br/>and completion test"] --> NewPlan{"Full plan after<br/>a finished run?"}
    Refresh -->|Finished run| Archive["Archive the prior page, stage notes and steers<br/>Keep task records and result evidence"]
    NewPlan -->|Yes| Archive
    Refresh -->|New or active run| Control["Set up or steer the queue"]
    NewPlan -->|First plan or edit| Control
    Archive --> Control
    Control --> Items["queue add / rank / skip<br/>Stages, prerequisites,<br/>proposals and cancellations"]
    Control --> Steer["queue steer / note<br/>Owner directions<br/>and stage updates"]
    Control --> Hold["queue pause / release<br/>Block or allow new claims"]
    Control --> Lane["queue lane / leave<br/>Join, replace or leave<br/>Interactive or unattended"]
```

#### Claim, check and finish

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220, "nodeSpacing": 28, "rankSpacing": 36}}}%%
flowchart TD
    accTitle: Claim and finish each ready item
    Runner([Queue worker]) --> Next["next [ID]<br/>Lowest rank or a named ready item"]
    Next --> Action{"Next action?"}
    Action -->|Hold or blocked| Wait["Check the wait reason<br/>Release, prerequisite, proposal<br/>or plan fix"]
    Action -->|Ready| Claim["begin --from ID<br/>Claim the item and open its task"]
    Action -->|Task already held| Work["Run the stage and its checks<br/>If cancelled, stop work"]
    Action -->|Finished| Stop([Stop])
    Wait -.->|When unblocked| Next
    Claim -.->|Claim refused| Next
    Claim --> Work
    Work --> Finish["finish --item ID<br/>Check, verdict, summary and evidence"]
    Finish -.->|Correct a refusal and retry| Work
    Finish -->|Accepted| Receipt["Close the task and item, append one result row<br/>Refresh SESSION.md"]
    Receipt --> Commit["Commit the work and files named by finish"]
    Commit --> Next
```

#### Build the session page and load context

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220, "nodeSpacing": 28, "rankSpacing": 36}}}%%
flowchart TD
    accTitle: The live session page and the context a worker receives
    Sources["Plan from SESSION.md and board records<br/>Items, holds, lanes, rules, steers, stage notes and results"]
    Sources --> Publish["Refresh on queue changes, startup or queue page<br/>Patch changed parts of the page"]
    Publish --> Page["task_list/SESSION.md<br/>Plan, steer summaries and stage notes<br/>Now, Next, waits, Done and result links"]
    Sources --> Commands["On request<br/>queue status [--full] for changes or a full summary<br/>next --brief for the item, rules and relevant results"]
    Sources --> Hooks["Automatic context"]
    Hooks --> Pointer["Fresh start or clear<br/>Live-page pointer if there is work or a hold"]
    Hooks --> Reader["Registered lane or queue item holder<br/>1,024-byte budget per board note"]
    Reader --> Inject["Join, first read, resume or compaction<br/>Current state and next action<br/><br/>Later tool or prompt boundaries<br/>Only unseen owner changes"]
    Page -->|Open for detail| Worker([Worker context])
    Commands --> Worker
    Pointer --> Worker
    Inject --> Worker
    classDef live fill:#e8f3ff,stroke:#23659b,color:#152c40
    class Page live
```

`queue status` remembers the last summary each session read. The hook compares owner facts with
its own per-session snapshot in `task_list/.ids/` and updates it after sending a note. A tool or
prompt boundary with no owner changes adds zero queue text. `HARNESS_BOARD_CONTEXT=off` turns
off automatic delivery.

- **Status and help.** `task_list/SESSION.md` holds the current plan. Fresh workers use `task.js queue status --full` to see the hold and ready items. `task.js queue --help` lists the commands.
- **Pause and release.** `task.js queue pause "<reason>"` holds new claims while a worker finishes an item it already holds. The hold survives restart and takeover. Use `task.js queue release` on the owner's go-ahead.
- **Join, take over or leave.** Use `task.js queue lane` to join. Use `task.js queue lane --replace <ended lane>` when the owner confirms that runner has ended. Use `task.js queue leave` to leave. If the owner asks to transfer an ended session's open task and its item, use `task.js adopt <id>`.
- **Items.** Each item is a file in `task_list/queue/`.
  - `task.js next` names the next ready item, with the two commands that run it.
  - `next --brief` prints a whole brief for a fresh subagent.
  - `begin --from <id>` opens the item.
  - `finish --verdict adopted|not-adopted|measured|inconclusive|failed --result <file> --summary "..."` closes it and appends one row to `task_list/results.jsonl`.
  - An item can wait on other items, or on the owner. `--waits-on E3` waits for E3 to finish, even as failed. `E3:result` needs a results file and a verdict other than failed. `E3:adopted` needs E3 adopted.
  - Only one session can take an item: `begin --from` claims it in one step. A task can close only its own item, and a retried `finish` adds no second results row.
  - `finish` names the board files this task wrote, to commit with the work. Other changed board files (another session's, or a rule or proposal change) are listed apart.
  - `task.js queue rank <id> <n>` moves an item. The lowest rank runs first, so 0 runs it next and 2.5 puts it between ranks 2 and 3.
- **Proposals from another session.** A research session working beside the lane adds items with `task.js queue add "<title>" --id <id> --proposed --goal "..." --plan "..."`. A proposed item does not run. `next`, `task.js queue` and the session page list it until the lane accepts it (`queue rank <id> <n>`) or rejects it (`queue skip <id> "<why>"`). So the lane keeps deciding what runs and in what order. The item records which session proposed it, and that session cannot accept it. `next --brief` gives no worker brief while a proposal waits. A research session needs little more than: "Propose each idea worth testing with `task.js queue add ... --proposed`. Do not run experiments, take queue items or commit; the queue session decides."
- **Rules and the live page.** Use `task.js queue goal` to edit the plan in `SESSION.md`. The page shows key stages, holds, change summaries and standing rules. Queue commands update the changed parts of the page. Review their unified diff with `git diff -- task_list/SESSION.md`.
- **Measures.** Each item is measured like any task, and the numbers land in three places:
  - **Results row:** minutes, priced tokens, refusals before `finish` accepted it, files and lines changed, checks, and the structure change.
  - **Session page:** each item's minutes and tokens, with a running total.
  - **`task.js report`:** a Queue section with items by state and verdict, cost per item, items an hour, refusals and the structure change.
- **Session start.** A fresh start refreshes `SESSION.md` and archives completed or skipped items in `queue/archive/`. It preserves pending items and claims. After an explicit resume or compaction, a runner gets a short note with the hold, its claim and the next action.
- **Queue mode.** Once work starts, a registered runner keeps working through ready items. An interactive lane or an owner hold lets the runner ask what it needs to proceed.
  - In an unattended lane, the `AskUserQuestion` tool is refused while the queue is running. The refusal says to decide (the safer choice when unsure) and write the question and the choice in `finish --left`. An item that cannot go on without the owner finishes as `inconclusive`, with the question in `--left`.
  - A turn that ends while an item is ready is refused once per item, with the same note and `task.js next`. The next stop is allowed, so a session the owner told to stop can still stop. This costs no model call. It is the fallback for a lane started without `/goal`.
  - Sessions outside the runner list can ask questions normally. A research session that only proposes items can stay outside the runner list.

Claude Haiku ran an 11-item queue in which the owner added an item, gave a new rule and cancelled an item mid-run:
- **Today's way** (a markdown queue file and a hand-kept status page) passed every check in 0 of 4 runs.
- **One session using these commands** passed every check in 5 of 5.
- **A dispatcher handing each item to a fresh subagent** passed every check in 4 of 5 runs, but used 27-96% more tokens at the context sizes tested.

The report, with timelines, example session pages and every number: [docs/study-3.md](docs/study-3.md).

### Fast harness regression checks

Run the coding and queue scenarios before and after a patch.

```powershell
node --test harness/task-system/tests/test_fast_scenarios.js
```

The tests check the coding receipt and the queue's hold, claim and result. They print elapsed
time and UTF-8 context bytes. Context bytes provide a local proxy for token use. Set
`HARNESS_SMOKE_SOURCE` to the absolute path to another checkout's `harness/` folder to run the
same scenarios against that revision and collect reference numbers.

```powershell
node tools/watch-harness-bugs.cjs "<path-to-HARNESS_BUGS.md>"
```

Add reports under a numbered Markdown heading such as `## 8. Incorrect queue count`. The
first scan remembers existing entries. New and revised entries produce use cases in
`private/harness-bug-inbox/`. Use `--once` for a single scan or `--after 7` to start with
all entries after issue 7. For each case, reproduce it on
the base revision, review the targeted patch, then rerun the case and the smoke tests.

### The board page and the queue with parallel sessions

The harness keeps a task index and a live queue page under `task_list/`.

- **Board page:** the section of `task_list/README.md` between the two `task.js board` marker lines. It lists the records in progress and the 25 most recently finished, from the record folders and the journal. Text outside the markers is kept. Records git ignores are left off.
- **Session page:** `task_list/SESSION.md` is the shared page for a queue run. It contains the plan between its plan markers and live sections generated from board records. The saved pages, stage notes and steers from finished runs live under `task_list/archive/queue-plans/`.

`begin --from <id>` claims the item, writes its task record and refreshes `SESSION.md`. `finish --verdict` closes the item, adds its results row, refreshes `SESSION.md` and names the board files to commit. A session can hold one ordinary task and separate records for the queue items it owns.

| Part | Starts | Ends |
|---|---|---|
| Board page | The first ordinary `begin`, `finish` or `adopt` in a repository | Persists across sessions and updates on those ordinary task commands |
| Queue | The owner adds items with `task.js queue add` and tells a session to work the queue | When no item is ready |
| Queue mode | A registered lane has begun work and work is ready or running | An owner hold, leaving the lane, or no ready or running item |

Why they leave normal work alone:

- Nothing runs in the background. Each part runs inside a command a session already calls, or inside a hook that checks its condition first.
- The queue-mode checks use the runner list and the current hold from the board. `test_lean_hooks.js` covers a parallel session that can still ask and stop.
- The stop reminder is capped. Each reminder text refuses once, then the stop is allowed (`tools/dispatch.cjs`).
- Before the 27 November deployment, 325 harness tests passed and two install-history tests were skipped. All 15 queue checks then passed on the installed copy. [Deployment record](task_list/done/58_help_fresh_queue_workers_join_and_take_over.md)

### How context use is measured

- **Per task:** `finish` reads Claude's transcripts for the time between `begin` and `finish`. It counts only the sessions that began or adopted the task, subagents included. Tokens are priced as input tokens: input ×1, cache write ×1.25 or ×2, cache read ×0.1, output ×5.
- **Per queue item:** the same numbers go into the item's results row, and onto the session page with a running total.
- **Hook text:** the dispatcher logs the characters each hook call adds to the conversation (`contextChars` in `state/hook-runs.jsonl`). `task.js report` adds them up.
- **Start-up text:** `task.js report` measures the instructions and listings every session starts with.
- **Per step (Study 3 only, not installed):** `follow-up/study-003/e2e/context.cjs` reads one session's transcript. It reports the context re-sent at each model step (median and largest) and the number of compactions. FYLD's lane sessions re-sent a median of about 405k tokens per step; the Study 3 tests reached 113k.
- **Limits:** Codex sessions are not read. A session counts toward a repository only if it started there, so a session started in another worktree shows "none found".

## Change the harness

On this PC the main checkout runs `dev` and its `harness/` folder is the installed copy. Test harness code in an isolated worktree before merging it into `dev`. Render from the installed copy while the lanes are idle. A docs-only update can go straight to `dev`.

For a separate installation, use the deploy script to test the committed change in a temporary clone before updating the installed copy. The [maintenance guide](docs/maintenance.md) covers both layouts and how to restore an older version.

Each push runs the harness tests and scratch installs on Ubuntu, macOS and Windows. [CI workflow](.github/workflows/harness.yml)

## Repository layout

| Path | What it is |
|---|---|
| [`harness/`](harness/) | The harness. Every change is made here, then deployed. Its own [README](harness/README.md) has the change log |
| `harness-history.bundle` | The installed harness's git history, with tags `v1`, `v2` and `v2.1`. Rewritten by each deploy |
| [`tools/deploy-harness.cjs`](tools/deploy-harness.cjs) | Deploys committed changes from `harness/` to the installed copy; self-test in `tools/deploy-harness-selftest.cjs` |
| [`.github/workflows/harness.yml`](.github/workflows/harness.yml) | Tests and a scratch install on Ubuntu, macOS and Windows, on every push |
| [`FINDINGS.md`](FINDINGS.md) | Results, design decisions and what each release changed |
| [`docs/study-1.md`](docs/study-1.md) | Study 1: the v1 harness on three small tasks |
| [`docs/maintenance.md`](docs/maintenance.md) | In-place and separate deployments, recovery and older versions |
| [`docs/worktrees.md`](docs/worktrees.md) | Archived study branches, saved drafts and evidence |
| [`follow-up/study-007/`](follow-up/study-007/) | Coding, queue and fresh-worker checks for the current release |
| [`follow-up/study-002/`](follow-up/study-002/) | Study 2 tools, protocols and measures |
| `archives/`, `experiments/`, the rest of `tools/`, `protocol.json` | Study 1 tools and inputs |
| `task_list/` | This study's own task records |

Run folders, frozen task inputs and the blind-review keys are not tracked, because they are large or private. See `.gitignore`.
