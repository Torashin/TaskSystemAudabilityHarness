---
name: model-routing
description: Choose the model, thinking level and helper for each job in Claude Code or Codex, decide how much review new code needs, and keep usage down. Load it before starting any helper, before a long job, when code you wrote may need a review, and when the user asks which model or level to use or what something costs.
---

# Model routing

A helper is a sub-agent. A copy is a helper that starts with this chat's whole conversation. Claude Code calls it a fork.

## Model and level

| Kind of work | Claude Code | Codex |
| --- | --- | --- |
| Finding files, renaming, sorting, converting: anything quick to check | Sonnet, low | Sol, low |
| Writing code to a settled plan, with tests | Opus, low | Sol, low |
| Bulk reading, searching and research | Sonnet, medium | Sol, medium |
| Clear edits to documents | Sonnet, high | Sol, medium |
| Drafting, engineering reasoning, code without a settled plan | Opus, medium | Sol, medium |
| A review, a limit, a safety conclusion, conflicting evidence, a fault with several possible causes, a plan for later work | Opus, high | Sol, high |
| A hard problem that high hasn't settled | Fable, high | Astra, low |

- Use the newest version of each family. Use max only when the user asks for it.
- Don't give code to Sonnet to save money. In a test on a large program it cost the same as Opus and took longer.
- When the user asks what to use, answer in four short parts: what to use, why, what would justify more, and how to check the result.

If a result isn't good enough, first check the sources, the brief and the tools. If steps were skipped, raise the level by one. If the model tried properly and was still wrong, use a larger family. If the same misconception comes back, change the evidence or the method.

## Copy or new helper

The global instructions say when a job goes to a helper.

- **Use a copy** for research, or when the job depends on what this chat has decided. It keeps the chat's model and level.
- **Use a new helper** for a review, for a job that needs another model or level, and for any job once the chat passes about 200,000 tokens. From about 100,000, do the same for a job of ten or more steps that each depend on the last.

| Job for a new helper | Claude Code | Codex |
| --- | --- | --- |
| Bulk reading, searching or following steps | Sonnet, medium | Sol, medium |
| Evidence review of a document | Sonnet, medium for up to about five pages, high for more | Sol, high |
| Clarity review of a document | Sonnet, medium | Sol, medium |
| Drafting, or code without a settled plan | This chat's model and level | This chat's model and level |
| Code to a settled plan | Opus, low | Sol, low |
| Code review | See below | See below |
| Exact facts from files, each quote then checked by a command | Haiku, medium | Terra, medium |
| Second look at code this chat also reviews in full | Haiku, high | None |

Haiku and Terra get nothing else, because they can miss a safety problem and give no sign of it. Don't use Luna.

- **Claude Code:** the Agent tool with `subagent_type` "fork" makes a copy. Start several helpers in one message, with `run_in_background` false so their answers arrive together. Use SendMessage for a follow-up.
- **Exact facts:** ask for the file, line and exact words of each, or UNKNOWN.
- **Second look at code:** start it first, do your own full review as if it weren't there, then keep only its real extra faults.
- **Codex:** a helper is a copy unless `fork_turns` is `"none"`. Set `model` and `reasoning_effort` for a new helper, and leave both out for a copy. Codex isn't told how long the chat is, so estimate it.

## Briefing a helper

1. Give the goal, the files to read, what has been decided and what to return. A new helper knows nothing else.
2. Tell it to do the whole job itself, save long findings in a file and report anything unexpected, above all a safety problem.
3. Don't redo its work. Continue the same helper for a follow-up on the same material.
4. Never have a helper check its own work.

## Reviewing code you wrote

Match the review to what a fault could do and to how much code changed. Take the first line that fits:

| The change | Review |
| --- | --- |
| Small, or easy to put right if it's wrong | None beyond the tests and your own read of the diff |
| A whole program or a large part of one, built from a plan | You check it against the plan at high and fix it. Then one new helper reviews it: Opus or Sol, high |
| Anything else: a new feature, or a change where a hidden fault could lose data, give wrong results or cause harm | One new helper: Opus or Sol, low, on that change only |

- **Keep it narrow.** Name the changed files and what they are meant to do. In a test, a review of one feature cost $2 at low and found more faults in that feature than an $8.90 review of the whole program.
- **Keep it fresh.** Give the request, the code and the tests. Leave out the plan and your own findings, so the helper questions both.
- **Ask for faults only.** For each one it gives the shortest way to show it. It fixes nothing. You confirm each fault, fix the real ones that matter and add a test for each.
- **Review once.** Another round needs the user's request, because every reviewer finds something new.

## Keeping usage down

1. Start a new chat for a new task, with a short written summary.
2. Put several commands in one step, and keep long output in a file.
3. Choose the model at the start. Changing it reprocesses the whole conversation at full cost. Changing the level doesn't.
4. Judge cost by the finished job. Three tries by a small model can cost more than one by a strong model.
5. Check prices and limits on the maker's page before you quote one: [Claude prices](https://platform.claude.com/docs/en/about-claude/pricing), [Claude models](https://platform.claude.com/docs/en/about-claude/models/overview), [Codex plans and credits](https://learn.chatgpt.com/docs/pricing), [Codex models](https://learn.chatgpt.com/docs/models).
