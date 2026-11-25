---
name: experiment-queue
description: "Session management for a list of experiments or tasks: decide whether the request needs a queue or one ordinary task record; build the queue from the owner's priorities in plain words; work through it one item at a time with measured results; take the owner's messages, questions and other sessions' proposals as it runs. Also how a research session proposes items to a queue running in another session."
when_to_use: "The owner gives several experiments or tasks to run in order, names priorities, says 'create the queue', 'run through the queue', 'work through these while I'm away', 'use the harness for session management', or asks a research session to propose experiments to the queue."
hooks:
  Stop:
    - hooks:
        - type: prompt
          prompt: "You check whether a Claude session may stop. Respond {\"ok\": false, \"reason\": \"Carry on with the queue: run task.js next.\"} only if the last assistant message shows the session is working through a task.js queue with items or proposals still left, and it neither quoted task.js next printing 'No item is ready' with no proposal waiting, nor says the owner told it to stop. In every other case respond {\"ok\": true}: a session doing an ordinary task, a session that only proposes items, a finished queue, or a stop the owner asked for. Hook input: $ARGUMENTS"
---

# Experiment queue

`T` below is `node "$HOME/.claude/task-system/task.js"`.

## 1. Decide: queue or one task

- **Queue:** three or more separate experiments or tasks, each with its own result, to run one after another; or the owner gives priorities or dependencies; or the work runs while the owner is away.
- **One task:** one change or one experiment, or a few edits that make one piece of work. Use `T begin` / `T finish` as usual, and do nothing else from this skill.

Say which you chose in one line, then go on.

## 2. Build the queue from the owner's words

- One item per experiment: `T queue add "<title>" --id <id> --goal "<goal>" --plan "<numbered steps with the exact commands>" --adopt-if "<rule>"`. Leave `--adopt-if` out for a measurement.
- Use the owner's ids if they gave any. Order: `--rank 1, 2, 3 ...` by their priority.
- Dependencies: `--waits-on <id>,<id>` waits for those items to finish, even as failed. `<id>:result` needs a results file and a verdict other than failed; `<id>:adopted` needs it adopted. Something only the owner can unblock: `--waits-on "owner: <what>"`.
- Standing rules the owner gave go in `task_list/queue/RULES.md`, one line each.
- Show the order in one short list (`T queue`), then start. The owner corrects by message.

## 3. Run it

Loop until the queue is done:

1. `T next`. If it lists proposals, decide them first: accept with `T queue rank <id> <n>` (the lowest rank runs first; 0 runs it next), or reject with `T queue skip <id> "<why>"`, for example because it repeats an item already queued or done.
2. `T begin --from <id> --files <files you will change>`.
3. Do the work. Follow `RULES.md`. Never write numbers you did not measure.
4. `T finish --checked "<command> -> <result>" --verdict <adopted|not-adopted|measured|inconclusive|failed> --result <results file> --summary "<two or three plain sentences>" --left "<what is left, or none>"`. failed and inconclusive are allowed results.
5. Commit the work and the board files `finish` names, with `git add` of named files. Files it lists as "also changed" are not this item's: commit a rule or proposal change of yours on its own, and leave other sessions' files alone.

When `T next` prints "No item is ready" with no proposal waiting, quote that line in your last message and stop.

## 4. While it runs

- **The owner's messages:** act on them and make the change last. New item: `T queue add` (`--rank 0` runs it next). Item no longer wanted: `T queue skip`. Re-order: `T queue rank`. New rule: a line in `RULES.md`.
- **The owner's questions:** answer in a few lines, then carry on in the same turn.
- **No questions back:** the owner is away. Decide, the safer way when unsure, and write the question and your choice in `finish --left`. An item that cannot go on without the owner finishes `inconclusive`.
- **A refused command:** run it once more as a single plain command (no `cd` or `&&` chain). If it is refused again, note it and carry on with the rest.
- **After a compaction:** re-read `task_list/queue/RULES.md` and `task_list/SESSION.md` before acting.

## 5. Proposing items to a queue another session runs

When you are a research session beside a running queue: read what the queue holds and found (`T queue`, `task_list/SESSION.md`), then add each idea worth testing with `T queue add "<title>" --id <id> --proposed --goal "..." --plan "..." --adopt-if "..."`. Leave out an idea that repeats a queued or finished item, and say why. Do not run experiments, take items or commit; the queue session decides.
