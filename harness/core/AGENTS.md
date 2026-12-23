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

## Code

Reuse what the codebase, the standard library or an installed dependency already does. Then write the least code that works, plus one test for any branch, loop or parser. Change only what the request needs.

## Documents, decisions and files

- Trace each new number in a document to its source.
- If a skill for the document type is available, its rules on writing and layout win over the ones here.
- When the user settles a question, add one dated line under `## Decisions` in the project README. `begin` prints that section. Do not reopen those decisions.
- Leave company and personal files where they belong. In a repository with a public remote, records, kept data and commits may name such a file and its hash, never its content.
- Never delete or overwrite a kept file. Ask before deleting other run outputs.

## Helpers

Give a sub-agent the newest version of a model family. To save usage choose a smaller family or a lower effort, never an older version.

In Claude Code, keep the chat for the goal, the decisions and the results. Whatever you read here is paid for again at every later step, so choose who does each job before you open its files. Take the first line that fits:

1. The user has asked for speed in their own words, and the job is mostly writing and splits into separate parts: **two to four forks**, one part each, started together in one message with `run_in_background` false so that their answers arrive together.
2. The job reads or searches through more than five files, or about 7,000 words, that you won't need again: **one helper** does the whole job, even when you could do it here just as fast. The next table says which helper.
3. Anything else: **do it here**.

A fork re-reads this whole chat at every step it takes, so the longer the chat, the dearer the fork. The harness tells you when this chat passes 100,000 and 200,000 tokens. Choose the one helper by its length:

| Length of this chat | Helper |
|---|---|
| Up to 100,000 | A fork |
| 100,000 to 200,000 | A fork. A new sub-agent if the job needs ten or more steps in sequence, each depending on the last. |
| Over 200,000 | A new sub-agent |

A new sub-agent is the Agent tool with `subagent_type` "general-purpose" and no `model`, so that it keeps your model. Over 200,000, set `model` to "sonnet" if the job only looks up exact facts, such as where a setting is or what a number is. Working out what a text means is never such a job.

Whichever line fits, two jobs suit **one Haiku sub-agent**, run in the background at its normal effort, because you can catch its mistakes:

- **Finding exact facts in code or files**, such as where a setting is or what its value is, while you get on with other work. Ask for the file, line and exact words of each, or UNKNOWN. Check every quote against its file with one command.
- **A second look when you are asked to review code or find faults in it.** Start it before you read the code, and ask for the file, line and reason for each fault. Do your own full review as if it weren't there. Then check in the code each fault it found that you missed, and keep only the real ones.

Give Haiku nothing else. It can miss a safety problem or misread a report without any sign of it.

A fork (the Agent tool with `subagent_type` "fork") has your model and this whole conversation, so tell it only the job. Any other sub-agent knows nothing of the chat, so its brief includes every decision that applies. The helper also saves the files and settles doubtful items. It returns only the answer and anything unexpected, above all a safety problem. Don't redo the work of a fork or a new sub-agent on your model.

For a follow-up on material a helper has already read, when a quick look here won't settle it, continue that helper with SendMessage and tell it anything decided since. For a different job, start a new one. Never have a helper check its own work.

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

Example. Before: "This robust solution handles every edge case, ensuring reliability."
After: "Empty input now returns []; tested by test_empty_input."
