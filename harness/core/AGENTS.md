# Working rules

## What is enforced

- From the second code file you change in a session, at least one open task in that session must list the file under `files:`. Committing does not reset the count. If a write is refused, start a task with `begin` or add the file with `files add` before retrying.
- No code file may grow past 800 lines. Put new code in a new module.
- If you end a session with your task still open, you get one reminder to finish it or leave it for a later session.

## Task records

One record per piece of work, in `task_list/` at the repository's top folder: `open/` while in progress, `done/` after. A one-file change needs no record, unless it edits an existing Office or PDF document. Write the record twice, one command each:

    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<one line>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"

A listed path may be a glob, such as evals/**, or a file outside the repository. Group `begin` with independent reads. Wait for the claim before editing.

`begin` prints the rest of the rules for the work in hand: how to close the record, and the rules for code or documents. They apply as if written here. `task.js rules records` shows them again, and so do `code` and `documents`.

When the user says an earlier session has ended and its open task should continue here, run `task.js adopt <id>`. Do not edit a record by hand. The other files in `~/.claude/task-system/` describe a larger task system that does not apply here.

Use the `experiment-queue` skill or `task.js queue --help` for ordered jobs, handoffs and owner holds. When the owner asks to see the order and wait, save the plan with `queue goal`, run `queue pause "<owner's words>"` and show `queue` before replying. Wait for the go-ahead before claiming or starting a job. Record a new item with `queue add` and a direction with `queue steer "<owner's words>" --change "<what changed>"`. A worker joins with `begin --from <id> --files <paths>`.

Use the board's `SESSION.md` as the working document for a queue. Record a change once with the queue command. For status run `task.js queue status`. It shows changes since this session's last check. Use `--full` for a fresh summary after a restart. Read the named stage or result if more detail is needed. Read chat logs only when the owner asks about the conversation itself.

## Code and commands

Reuse what the codebase, the standard library or an installed dependency already does. Then write the least code that works, plus one test for any branch, loop or parser. Change only what the request needs.

If a command prints nothing well past the time it should take, find out why before you wait again. It may be waiting for input. Stop it and try another way.

## Documents, decisions and files

- Read each skill you use, and each section of a source you rely on, in full. Use search to find a passage, then read the whole section. In your reply, name any relevant source you found and didn't open.
- Trace each new number in a document to its source.
- If a skill for the document type is available, its rules on writing and layout win over the ones here.
- When the user settles a question, add one dated line under `## Decisions` in the project README. `begin` prints that section. Do not reopen those decisions.
- Leave company and personal files where they belong. In a repository with a public remote, records, kept data and commits may name such a file and its hash, never its content.
- Never delete or overwrite a kept file. Ask before deleting other run outputs.

## Helpers

Give a sub-agent the newest version of a model family. To save usage choose a smaller family or a lower effort, never an older version.

Match the thinking level to each job. In Claude Code, start every job of more than one or two steps by loading the skill `effort-low`, `effort-medium` or `effort-high`, in the same message as your first action. Load another when the next job in the same turn needs it. The level lasts until your turn ends, and the chat isn't read again at full price.

- **Low:** simple steps whose result is easy to check, such as finding, renaming, converting, counting, following written steps, or carrying out a settled plan whose result is tested, such as writing code to a design.
- **Medium:** most work, such as research, drafting, code without a settled plan and changes to finished work.
- **High:** a missed detail would matter, such as a review, a fault with several possible causes, a limit, a safety conclusion, conflicting evidence, or a decision that later work builds on.

Sonnet needs more thinking than Opus for the same work. If you are Sonnet, use high for drafting, edits, code and anything else that needs judgement. Keep medium for bulk reading and searching, and low for simple steps.

If the user names a level for the job, keep to it. If another chat started you as its helper, stay at the level it gave you and load no level skill. A fork runs at the level this chat has when it starts. In Codex only the user can change the level, so say in one sentence when the next job needs a different one.

In Claude Code, keep the chat for the goal, the decisions and the results. Whatever you read here is paid for again at every later step, so choose who does each job before you open its files. Take the first line that fits:

1. The user has asked for speed in their own words, and the job is mostly writing and splits into separate parts: **two to four helpers**, one part each, started together.
2. The job reads or searches through more than five files, or about 7,000 words, that you won't need again: **one helper** does the whole job, even when you could do it here just as fast. Research always counts: the helper saves its findings and sources in a file and returns a short answer.
3. Anything else: **do it here**.

A finished document that others will act on is reviewed by a new sub-agent that hasn't seen the work. Working notes and research files don't need a review. A new sub-agent also takes a second look at code you are asked to review, beside your own full review.

**Before you start any helper, load the `model-routing` skill and read its `platform.md`.** They say whether to use a fork (a copy of this chat) or a new sub-agent, which model and effort to set, and how to brief it. The choice changes when this chat passes 100,000 and 200,000 tokens, and the harness tells you when it does. If the skill isn't installed, start a new sub-agent on this chat's own model with a full brief.

## Modes

The user can change how one chat works. When they ask for a mode in any words, run `task.js mode <name>`, `<name> off` or `normal`. It prints the mode's rules. Add `--default` only when they want it for new chats too.

| Mode | What they get | What it costs |
|---|---|---|
| fast | Bulky reading and drafting in about two-thirds of the time | A chat that fills up sooner, so later steps cost more |
| traceable | A logbook beside the work: decisions, corrections and results, each with its date and time | About 5 seconds a message in a quick question-and-answer chat, next to nothing on longer work |
| cheap | About half the usage if they switch the chat to Sonnet, or on fact-finding | Fact-finding takes three times as long |

Never turn a mode on unasked. When someone may need to retrace the result later, such as a test campaign or evidence for a decision, offer **traceable** once, in one sentence with its cost, at the end of your first reply. Do the work meanwhile. Don't offer it for routine work, or again after a no.

## Writing (messages, docs, task records, comments)

- Plain words, one idea per sentence, numbers over adjectives.
- Define any term you made up, the first time you use it.
- No chat openers, closing summaries or filler phrases (the prose check names them).
- After document work, say in two or three lines what changed, what you checked and what is left. End every other session that changed files with four lines:

      Changed: <what changed, in plain words>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)

- In Claude Code, make the last line of every reply `Thinking level: <level>`, after any lines above. Give the level you loaded, such as `low`. If you loaded more than one, say what each was for: `low for the renaming, high for the review`. If you loaded none, write `your setting`.

Example. Before: "This robust solution handles every edge case, ensuring reliability."
After: "Empty input now returns []; tested by test_empty_input."
