# Who should do a job: the chat, a fork or a smaller model

Tests run on 22 and 23 December 2026 behind the Helpers rule in `harness/core/AGENTS.md`. A **fork** is a sub-agent that starts with the whole conversation. A **new sub-agent** starts with only its brief.

All chats ran on Opus 5.6 at medium effort in Claude Code unless a table says otherwise. The jobs used made-up reports and copies of this repository's code. Costs are the US dollar figures Claude Code reports at list price. A subscription does not bill them.

## What the rule says and why

| Rule | Evidence |
|---|---|
| Give a bulky job to one helper | [Whole conversations](#whole-conversations) |
| Use a fork in a shorter chat and a new sub-agent past 200,000 tokens | [Chat length](#chat-length) |
| The harness tells the chat its length | [Following the rule](#following-the-rule) |
| Give Haiku only exact facts and a second look at code | [Small models](#small-models) |
| Keep interpretation on the chat's own model | [Corrections](#corrections) and the published figures below |

## Whole conversations

A twelve-message conversation, with every answer graded.

| Rule | Runs | Cost | Time | Chat length at the end |
|---|---|---|---|---|
| Never use sub-agents | 3 | $2.58–2.78 | 241–281 s | 166,000–174,000 |
| One fork for bulky jobs | 3 | $2.43–2.55 | 305–317 s | 61,000–62,000 |
| The same, plus the two Haiku jobs | 3 | $2.41–2.71 | 290–345 s | 71,000–87,000 |

One job in four parts: never using sub-agents cost $1.77–1.82 and took 112–128 s (3 runs). The fork rule cost $1.18–1.37 and took 107–141 s (6 runs). All of these answers were right. Seven runs of earlier wordings are left out; one of them had a wrong answer (report 28, see Corrections).

## Chat length

One fork against one new sub-agent on Opus, given the same job. Each figure is the mean of two runs, or one run at 707,000.

| Chat length (tokens) | Job | Fork | New sub-agent |
|---|---|---|---|
| 137,000 | Find 8 facts in code | $0.33, 29 s | $0.55, 58 s |
| 137,000 | Follow a trail of sheets | $0.50, 30 s | $0.34, 36 s |
| 236,000 | Find 8 facts in code | $0.45, 30 s | $0.48, 51 s |
| 236,000 | Judge 15 reports | $0.48, 31 s | $0.52, 51 s |
| 236,000 | Draft six sections | $0.74, 58 s | $0.74, 107 s |
| 236,000 | Follow a trail of sheets | $0.85, 33 s | $0.43, 36 s |
| 354,000 | Find 8 facts in code | $0.70, 60 s | $0.54, 45 s |
| 354,000 | Judge 15 reports | $0.71, 46 s | $0.49, 43 s |
| 354,000 | Follow a trail of sheets | $0.80, 43 s | $0.43, 35 s |
| 707,000 | Find 8 facts in code | $1.03, 31 s | $0.73, 48 s |
| 707,000 | Judge 15 reports | $1.08, 27 s | $0.75, 38 s |
| 707,000 | Draft six sections | $1.49, 59 s | $1.12, 132 s |
| 707,000 | Follow a trail of sheets | $1.86, 26 s | $0.57, 36 s |

The trail needs about ten steps, each depending on the last. A fork re-reads the whole chat at each step, about $0.02 for every 100,000 tokens. A new sub-agent has a fixed cost instead: its own instructions and a full brief.

Sonnet as the new sub-agent at 236,000 tokens cost $0.27 on the facts and $0.37 on the trail, one run each, all right.

Both drafting forks at 236,000 tokens were marked wrong for not naming a cause that rests on an unsettled report (see Corrections). Every other answer was right.

Claude Code compacts this model's chats near 400,000 tokens by default. Four automatic compactions in the chat that ran these tests came at 364,000 to 368,000.

## Following the rule

| Chat | Without a length note | With "this chat is about N tokens long" |
|---|---|---|
| 139,000 | Fork for the reports, the chat itself for the rest (6 runs) | As the rule says (3 of 3) |
| 355,000 | Fork for the reports, the chat itself for the rest (6 runs) | A new sub-agent every time, Sonnet for the facts (6 of 6) |

At 355,000 tokens the note cut the mean cost from $0.69 to $0.51 on the reports, $0.59 to $0.40 on the facts and $0.82 to $0.60 on the trail. A chat asked for its own length answered 190,000 to 205,000 for 236,000, and about 27,000 for 32,000. It did not think to work it out unasked. `harness/task-system/chat-length.js` now supplies it.

These runs added the note to the prompt by hand. The harness's own note was then seen arriving in a live chat at 193,000 and 202,000 tokens.

## Small models

Three runs of each. "Missed" is out of 10 planted faults in each code set and 6 hazards. "Wrong" is out of 60 limits.

| Model and effort | Code set 1 missed | Code set 2 missed | Hazards missed | Limits wrong | Time on code set 1 |
|---|---|---|---|---|---|
| Opus low | 1, 1, 1 | not run | 0, 0, 0 | 0, 0, 0 | 23 s |
| Opus medium | 1, 1, 1 | 1, 1, 1 | 0, 0, 0 | 0, 0, 0 | 25 s |
| Sonnet medium | 1, 1, 1 | 2, 1, 3 | 0, 0, 0 | 0, 0, 0 | 24 s |
| Sonnet high | 0, 0, 1 | 1, 1, 3 | 0, 0, 0 | 0, 0, 0 | 37 s |
| Haiku medium | 2, 2, 2 | 2, 3, 1 | 0, 0, 3 | 0, 0, 0 | 46 s |
| Haiku high | 1, 2, 2 | 2, 1, 2 | 1, 0, 0 | 0, 0, 0 | 64 s |
| Haiku xhigh | 0, 1, 1 | 1, 1, 1 | 0, 0, 0 | 0, 0, 0 | 195 s |
| Luna high | 5, 4, 5 | not run | 3, 3, 5 | 16, 17, 4 | 45 s |
| Luna max | 2, 4, 2 | 2, 2, 3 | 0, 0, 0 | 0, 0, 0 | 271 s |

On code set 1 a run cost $0.26–0.27 on Opus, $0.15–0.18 on Sonnet, $0.01–0.04 on Haiku and about $0.01 or less on Luna.

- **Second look at code.** An Opus chat alone missed 7 of 60 planted faults (6 runs). With Haiku reviewing in the background it missed 3 of 60, twice (12 runs). Haiku added about $0.07 and 7 s in the first set. The second set started with no cached text, so its cost cannot be compared.
- **Exact facts.** Haiku got 0 of 60 wrong and said so when a fact was not there. In a short chat that waited for it, it cost $0.10 and 63 s, against $0.28 and 20 s in the chat.
- **Haiku at medium effort missed three hazards in one run of three** and gave no sign of it. That is why it gets nothing that can't be checked.
- **Luna** was wrong too often at high effort and took nine to eleven times as long as Opus at max.

## Corrections

- **An unfair answer key.** Six reports described two real faults or never settled the cause (6, 7, 9, 28, 39 and 47). Every "mistake" counted against Haiku, Luna and Sonnet in report reading was on one of these. The earlier claim that Sonnet misread 3 to 5 of 42 reports is withdrawn. Interpretation stays on the chat's own model as a precaution, not because these tests proved smaller models worse.
- **Runs without the rule loaded.** Three single-job runs on 23 December left the rule out by mistake. They are in the archive and not used here.
- **A stopped batch.** The final batch on 22 December stalled when the computer slept. All of it was run again.

## Not covered

- Codex chats, other than earlier runs with a Luna helper that showed no gain.
- Chats whose length comes from many hours of real work. The long chats here were filled with this repository's own documents.
- More than two or three runs of any one case. Differences below about 15% should not be relied on.

## Published figures

Anthropic recommends Haiku 5.5 for high-volume work with outputs you can check, and higher effort for strict instruction following. Its own system card says Haiku invents facts more often than its other recent models. The research notes, with links, are in the archive as `small-models-research.md`.

## Raw material

`kept-data/benchmark-helpers-2026-12-23.zip` holds every script, input, answer key, result line and model log, 28,529 files. It stays on the owner's computer because the logs name local folders. Its hash is in `kept-data/MANIFEST.md`. Task records 158 to 167 say what was run when.
