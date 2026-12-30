# Who should do a job: the chat, a fork or a smaller model

Tests run from 22 to 25 December 2026. They are behind the Helpers rule in `harness/core/AGENTS.md` and the `model-routing` skill. A **fork** is a sub-agent that starts with the whole conversation. A **new sub-agent** starts with only its brief.

All chats ran on Opus 5.6 at medium effort in Claude Code unless a table says otherwise. The jobs used made-up reports and copies of this repository's code. Costs are the US dollar figures Claude Code reports at list price. A subscription does not bill them.

## What the rule says and why

| Rule | Evidence |
|---|---|
| Give a bulky job to one helper | [Whole conversations](#whole-conversations) |
| Use a fork in a shorter chat and a new sub-agent past 200,000 tokens | [Chat length](#chat-length) |
| The harness tells the chat its length | [Following the rule](#following-the-rule) |
| Give Haiku only exact facts and a second look at code | [Small models](#small-models) |
| Let a chat set its own thinking level for each job | [Choosing the thinking level](#choosing-the-thinking-level-for-each-job) |
| Set the model and effort by the job | [Model and effort by job](#model-and-effort-by-job) |
| Give a report one evidence review, on Sonnet at medium effort up to about five pages and high for more | [Report reviews](#report-reviews) |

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

These runs added the note to the prompt by hand. The harness's own note was then seen arriving in a live chat at 193,000 and 202,000 tokens. After a compaction, the message that points the chat back to its record also says the chat is short again.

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

## Model and effort by job

Each job went to a new sub-agent with the brief a chat would write. Two runs of each, at low, medium and high effort. The ranges cover all three efforts.

| Job | Opus | Sonnet | Wrong |
|---|---|---|---|
| Judge the cause in 15 reports | $0.35–0.52, 16–18 s | $0.18–0.31, 16–27 s | none |
| Find 8 facts | $0.31–0.55, 20–27 s | $0.14–0.19, 17–24 s | none |
| Follow a trail of steps | $0.17–0.31, 13–25 s | $0.11–0.18, 21–25 s | none |
| Check a design for 6 faults | $0.13–0.19, 15–20 s | $0.07–0.10, 15–22 s | none |
| Draft a report | $0.53–0.62, 51–68 s | $0.23–0.34, 34–77 s | Sonnet left out one or two agreed cause names in 5 of 6 drafts |

- Effort made no difference to the answers on the first four jobs, so they go to Sonnet at medium. The causes missing from Sonnet's drafts came from reports that never settled the cause. Drafting still stays on the chat's own model.
- Haiku found the 8 facts with none wrong at medium, high and xhigh effort, three runs each, for $0.01–0.03. Higher effort only took longer: 24–39 s, 30–47 s and 56–62 s.

## Changing the thinking level part-way

One saved chat was continued at different levels on 23 December 2026. The question was whether the stored conversation was still reused, because reading it again costs far more.

| Where | Change | Tokens reused |
|---|---|---|
| Claude Code 2.1.357, Opus and Sonnet 5.6 | medium to low, medium or high | about 80,300 to 80,700, the same at every level |
| T3, one real Opus 5.6 chat | five changes between medium and high, at 63,000 to 311,000 tokens | all of it each time |
| Codex, Sol 6.2 | medium to high | 39,546 of 39,568 |

- **A copy of the chat keeps the chat's level.** A Claude Code fork started with `effort` set to high ran at medium. Codex says a full copy can't be given a `reasoning_effort`.
- **A skill can change the level until the turn ends.** A line such as `effort: high` in its header does it in Claude Code. The new level starts at the next step, can change again in the same turn, and goes back at the next message. Loading one adds about 200 to 320 tokens. A fork started in that turn runs at the new level.

## Choosing the thinking level for each job

In Claude Code a chat now picks its own level with the skills `effort-low`, `effort-medium` and `effort-high`. Opus 5.6 reviewed code with 10 planted faults, three runs at each level:

| Level | Code set 1 missed | Code set 2 missed | Cost of a run | Time |
|---|---|---|---|---|
| Low | 1, 1, 1 | 2, 3, 2 | $0.26–0.28 | 15–30 s |
| Medium | 1, 1, 1 | 1, 1, 3 | $0.27–0.29 | 17–30 s |
| High | 1, 1, 1 | 1, 1, 1 | $0.30–0.34 | 25–45 s |
| Extra high | 1, 1, 0 | 1, 1, 1 | $0.38–0.46 | 47–75 s |

High found more on the harder set for about 15% more cost. Extra high found one more fault in six runs, so there is no skill for it.

Sonnet 5.6 on code set 2, three runs at each level:

| Level | Missed | False faults | Cost of a run | Time |
|---|---|---|---|---|
| Low | 2, 1, 3 | 1 | $0.14 | 17–18 s |
| Medium | 1, 2, 3 | 0 | $0.14–0.15 | 18–20 s |
| High | 1, 1, 1 | 0 | $0.15–0.17 | 23–31 s |
| Extra high | 1, 1, 1 | 2 | $0.20–0.23 | 43–53 s |

On code set 1, Sonnet missed 1, 1, 1 at high and at extra high. High matched Opus at high on set 2. The [report review](#report-reviews) agrees: Sonnet at high found as many serious faults as Opus at medium, and fewer at medium. So Sonnet uses high where Opus would use medium, and stops there. Bulk reading, searching and following steps stay at medium or below, because every answer was right at every level.

A conversation of eight messages was started at high, three runs each way:

| Chat | Mean cost | Mean time | Wrong answers |
|---|---|---|---|
| Stays at high | $1.87 | 255 s | none |
| Sets its own level | $1.71 | 232 s | none |

- Every one of its 21 jobs started with a fitting level: low for finding facts, following a trail, renaming files and adding up hours, and high for comparing requirements, unsettled causes and a design review.
- Much of the difference came from when a chat happened to use a helper. On the four jobs done without one in every run, the saving was 17%. Three runs are too few to be sure of either figure.
- An earlier wording asked the chat to change level only when needed. Over 13 messages it went to high when it should and never went to low, and cost about the same as staying at medium ($4.41 against $4.51, three runs each, all answers right).

## One long mixed chat with all the rules

One run each on 24 December 2026, side by side, both starting on Opus 5.6 at medium. The 11 messages were research, two questions, a coding job, a technical memo, two questions, two changes to the memo, a slide deck and a last question. The bench data was invented so that the answers were known. One chat used all the rules. The other worked alone, with no helpers and no change of level.

| | Opus alone, medium | All the rules |
|---|---|---|
| Time | 23.8 min | 45.6 min |
| Cost | $11.06 | $16.11 |
| Cost and time of the memo alone | $2.59, 5.4 min | $7.09, 21.9 min |
| Tool, checks right on visible and hidden data | 27 of 27, 27 of 27 | 27 of 27, 27 of 27 |
| Serious errors found by a blind evidence review | 3 | 0 |
| Memo preferred by two blind reviewers | | Both, clearly |

- Both chats noticed a planted stuck sensor and carried both changes through correctly.
- The chat with the rules went back to the raw logs and found a cooling problem the other missed. Its Sonnet reviewer then made it test its proposal on 18 logs instead of 10 and soften several claims.
- It chose high for five of the six larger jobs and medium for the slides. It loaded no level for the short questions.
- It did not hand the bulky research reading to one helper, as the rule asks. It used five small page-fetching helpers and read the rest itself. Its chat filled up and was compacted twice, against once for the other.
- With one run each, the test cannot say how often this gap would appear, or how much came from the level and how much from the review.

## Retrying single steps of that chat

Copies of the chats above, cut just before one message, repeated that message with other settings. All of it is one job, so it shows causes to look into, not general rules.

**Research, given to one helper in a fresh chat at medium**

| Helper | Time | Cost |
|---|---|---|
| Copy of the chat, on Opus | 17.2 and 10.8 min | $3.93 and $2.92 |
| New sub-agent, Sonnet, started at medium but switched itself to high | 26.4 and 22.6 min | $6.53 and $6.71 |
| New sub-agent, Sonnet, kept at medium | 32.9 and 16.7 min | $4.70 and $4.32 |

The chat was about 64,000 to 91,000 tokens long after this step, against 261,000 when it did the research itself. That run cost $3.78 and took 11.2 min, so the step itself costs about the same and every later step is cheaper.

**Memo.** Costs leave out the review helpers and allow for the copy storing the chat again.

| Run | Time | Cost | Blind rank |
|---|---|---|---|
| First full-rules run, high | 21.9 min | $5.72 | 1 |
| High, repeated | 18.6 min | $4.11 | 2 |
| Medium | 13.3 min | $3.21 | 3 |
| Medium, repeated | 15.1 min | $3.31 | 4 |
| Opus alone, medium | 5.4 min | $2.60 | 5 |

Gemini ranked the five unlabelled memos once. The medium memos used about half of the earlier logs. The repeated high memo missed the same logs in its first draft, and its reviewer found them in a folder above the one the chat had used. Both medium chats had sent the reviewer only to the files they had used.

**Changing the finished memo.** One change repeated at low (twice), medium and high was right every time, in 95 to 114, 128 and 214 seconds.

**Review brief.** A new brief asks what relevant data the document leaves out. Two Sonnet reviews at medium, given the folder that holds the logs, both found all eight missing logs, in 3.6 and 3.3 min for $0.65 and $0.55. In a full repeat of the memo, the reviewer was given a whole library and did not find them. That memo used 10 of the 18 logs. Its claim that a trial warning caught nothing else is wrong, because an unused log holds a 14-minute episode.

## Helpers that changed their own level

Every helper started at medium in the long tests, four of four, loaded the skill for high itself. It reads the same rules as the chat. One sentence in the rules now tells a helper to stay at the level it was given. In small trials, 1 of 4 helpers changed level without the sentence and none of 6 with it.

## The review brief on other documents

Sonnet reviewed two documents with known faults, twice at each level. An Opus grader matched the findings to the answer key without knowing the level. The guide was written for the test, with planted faults. The report is the one under [Report reviews](#report-reviews).

| Document and brief | Serious faults found, medium | Serious faults found, high | Cost, medium | Cost, high |
|---|---|---|---|---|
| One-page guide, 7 serious; new brief, 500-word limit | 7, 7 | 7, 7 | $0.85–0.91 | $0.94–0.96 |
| Long report, 10 serious; new brief, 500-word limit | 6, 5 | 4, 4 | $1.13–1.17 | $1.96–2.20 |
| Long report; new brief, no limit | 6, 6 | 9, 6 | $1.43–1.71 | $2.28–2.66 |
| Long report; earlier brief | 4, 6 | 8, 7 | $1.37–1.65 | $3.87–4.12 |

- The word limit cut off real findings, so the brief has none.
- A short document is reviewed at medium and a long one at high. The line at about five pages is a judgement, not a tested value.
- At high, the new brief found as much as the earlier one for about $1.50 less.

## What fresh chats choose with the new wording

Two chats each were asked what they would do, without doing it. All 12 chose medium for research, a change to a finished report and a clear coding job, and high for a limit, a fault with three possible causes and a review of a 12-page report. Research and the review went to a new helper.

**Not settled:** whether a first report draft at medium is as good as one at high. Both medium memos ranked below both high ones, on one job. The rules still give high to limits, safety conclusions and conflicting evidence.

## The long chat again with the new rules

One run on 24 December 2026, same 11 messages, after the changes above were installed.

| | Opus alone, medium | Old rules | New rules |
|---|---|---|---|
| Time | 23.8 min | 45.6 min | 59.0 min |
| Cost | $11.06 | $16.11 | $15.02 |
| Research step | 6.1 min, $3.13 | 11.2 min, $3.78 | 29.0 min, $4.96 |
| Memo step | 5.4 min, $2.59 | 21.9 min, $7.09 | 16.1 min, $4.84 |
| Tool, checks right on visible and hidden data | 27 of 27, 27 of 27 | 27 of 27, 27 of 27 | 27 of 27, 27 of 27 |
| Serious errors in the final memo, two blind reviewers | 1, 1 | 0, 0 | 0, 0 |
| Overall place, two blind reviewers | 3, 3 | 1, 2 | 2, 1 |

- The chat used medium throughout, and gave the research to one copy of itself, which took 6.5 min.
- It then had the working research notes reviewed. That took 20.3 min. About 16 of those went on a command that was waiting for input that never came.
- Without the notes review the run would have taken about 39 min.
- The memo at medium matched the earlier one at high. It used nine of the 18 earlier logs, and its conclusion holds on all 18.

**Two rules changed after this run.** Each was tried with the old and new wording.

| Test | Old wording | New wording |
|---|---|---|
| Chat has just saved a research file: does it start a review? | 5 of 5 | 0 of 5 |
| Chat has just finished a memo or a work instruction: does it start a review? | 4 of 4 | 4 of 4 |
| Helper runs a script that never finishes: time to stop it and answer | 100, 81, 89, 144 s | 85, 53, 29, 50 s |

The whole chat has not been run again with these two changes.

## Report reviews

A real engineering report with 29 confirmed faults, 10 of them serious, was reviewed against its data and code. Two runs of each.

| Reviewer | Serious faults found, of 10 | Cost | Time |
|---|---|---|---|
| Opus low | 6, 7 | $4.01–4.08 | 7–8 min |
| Opus medium | 8, 7 | $5.41–5.45 | 8–9 min |
| Opus high | 8, 8 | $5.69–6.19 | 11 min |
| Sonnet medium | 4, 6 | $1.37–1.65 | 5 min |
| Sonnet high | 8, 7 | $3.87–4.12 | 12–13 min |

- Sonnet at high found as many as Opus at medium for about $1.40 less, and took about 4 minutes longer. The owner chose it.
- A self-read by the writer cost $2.21–2.81 and added no serious fault that the evidence review had missed. A clarity review, by someone given only the report, finds wording faults and no serious ones.
- One report is a small sample. The faults were ones already confirmed, so faults nobody has found are not counted.
- One self-read's search printed a line of the answer key by accident. It said so and left the point out.

## What chats choose with the list

| Request | Runs | Choice |
|---|---|---|
| Evidence review | 2 | New sub-agent, Sonnet high |
| Clarity review | 2 | New sub-agent, Sonnet medium |
| Read 12 reports, told the chat is 230,000 tokens long | 2 | New sub-agent, Sonnet medium |
| Read 12 reports in a short chat | 2 | Fork |
| Review a 9-line file | 2 | The chat alone |
| Review three real files | 3 | Haiku in the background, twice at high and once at medium |

## Easy and hard coding problems

On 24 December, Opus 5.6 solved contest problems from LiveCodeBench, a public set with difficulty ratings and hidden tests. Each run saw only the problem text and wrote one Python program. The first part gave 2 easy and 4 hard problems to four setups, once each. Three had a fixed level and no harness. The fourth had the full rules and started at medium.

| Hard problems | Low | Medium | High | Full rules |
|---|---|---|---|---|
| Solved | 4 of 4 | 4 of 4 | 4 of 4 | 4 of 4 |
| Average cost | $0.09 | $0.10 | $0.10 | $0.22 |
| Average time | 26 s | 30 s | 32 s | 32 s |
| Average tokens written | 1,846 | 1,916 | 2,178 | 1,926 |

All four setups also solved both easy problems. With the full rules, no run changed its level.

The second part gave 31 more hard problems to low alone, to find some it would fail. The marking failed four of them, and none was a wrong answer:

- Two problems accept any valid answer, but the marking compared the text with one sample answer. A checker written from the problem's own conditions passed every case.
- A third accepts any valid answer too. The same kind of check passed 43 of 44 cases. In the last case the program found a valid answer costing 1, and the reference answer costs 2.
- In the fourth, one reference answer of 43 disagrees with the winning rule the program used. That rule matched exhaustive play on all 319 small games tried, with one to seven piles.

So low solved all 35 hard problems. These problems can't show whether a higher level helps, or whether the rules choose the right one. They are also public and date from January to April 2025, so the model may have seen them. They are short, single-file puzzles, unlike a change to a large codebase. All 55 runs cost $7.27.

## A large app written by Opus or Sonnet

On 24 December, two versions of an SQL database engine were built from scratch in plain Python. The specification asked for the behaviour of SQLite 3.53, crash safety, several connections at once and ten speed limits. SQLite itself was blocked. Opus 5.6 planned the design once, at high. In version C the same chat wrote the code at low. In version D it gave the writing to one Sonnet 5.6 helper at high. In both, the Opus chat then reviewed and repaired the code at high. This harness was switched off. Each version was built once.

| Stage | C: Opus writes at low | D: Sonnet writes at high |
|---|---|---|
| Shared plan | $3.19, 15 min | $3.19, 15 min |
| Writing | $9.26, 37 min | $9.68, 57 min |
| Review and repair | $6.76, 26 min | $6.78, 24 min |
| Total | $19.21, 79 min | $19.65, 97 min |
| Tokens written for the code | 273,000 | 464,000, plus 2,000 by Opus |

Hidden tests compared each version with SQLite:

| Test | C as built | C reviewed | D as built | D reviewed |
|---|---|---|---|---|
| Written steps, of 869 | 860 | 863 | 865 | 865 |
| Random queries, of 7,619 | 7,591 | 7,592 | 7,597 | 7,597 |
| Runs of random changes, of 100 | 88 | 88 | 88 | 88 |
| Speed limits, of 10 | 10 | 10 | 10 | 10 |
| Writer killed at random, 12 rounds | 12 | 12 | 12 | 12 |

- **Sonnet saved nothing.** It wrote 70% more tokens than Opus, which cancelled its lower price, and took 20 minutes longer to write the code.
- **Quality was level.** D was slightly ahead on the hidden tests. The differences are too small to rely on from one run.
- **Each review found faults the hidden tests missed.** The reports claim about 25 faults for C and 20 for D. The SQL from the tests each review added was replayed on SQLite and on all four versions:

| Statements that differ from SQLite | C as built | C reviewed | D as built | D reviewed |
|---|---|---|---|---|
| SQL from the review of C, 214 statements | 34 | 1 | 24 | 22 |
| SQL from the review of D, 78 statements | 16 | 11 | 26 | 2 |

Each review fixed nearly everything it tested for, and left most of what the other review found. So one review at high is worth its cost on code like this, and doesn't find everything. Four of the 22 are queries that D ran too slowly to finish in 40 seconds. Some later statements in a database fail only because an earlier one did.

Not tested: one level throughout, a build without the plan, or several Sonnet helpers at once.

### A fresh reviewer after the planner's review

In both versions the chat that wrote the plan also did the review. On 25 December a new Opus chat at high looked for faults in each reviewed version. It had the specification, the code and its tests, but not the plan. It fixed nothing.

| | C reviewed | D reviewed |
|---|---|---|
| Faults reported | 28 | 51 |
| Confirmed | 28 | 51 |
| Cost | $8.25 | $8.91 |
| Time | 29 min | 33 min |

- **How they were confirmed.** 73 gave a different result from SQLite 3.53.4 in a direct replay. Two more differ only in the last digit of a number or in row order. The replay's comparison hides that, so they were checked separately. The other four have a script, and all four scripts showed the fault. Two of those are speed faults and one is file size.
- **The planner's review had missed them all.** All 73 faults from the replay were already in the code before that review.
- **Some matter.** They include joins that lose rows, orphan rows after a foreign key action, a view update that is silently lost and a connection that can no longer read the database. Many others are rare, such as limits on 500-term queries.
- **Shared blind spots.** Of those 73 faults, 11 of 24 in C and 24 of 49 in D are also in the other version.

The same brief was then run at low and at medium. Two more reviewers, at low and high, were asked about one feature only: the foreign keys in D, 293 of its 11,154 lines plus the places that call them.

| Reviewer | Faults in C | Faults in D | Cost each | Time |
|---|---|---|---|---|
| Whole program, low | 16 | 25 | $5.20–5.52 | 15–18 min |
| Whole program, medium | 18 | 26 | $5.67–5.69 | 18–19 min |
| Whole program, high | 28 | 51 | $8.25–8.91 | 29–33 min |
| Foreign keys only, low | not run | 20 | $2.01 | 7 min |
| Foreign keys only, high | not run | 21 | $2.81 | 9 min |

- **All 126 extra faults were confirmed** in the same way: 85 from the whole-program reviews and 41 from the narrow ones.
- **On a whole program, high is worth it.** It found nearly twice as many faults for about 60% more money. Medium was no better than low.
- **On one feature, low is enough.** It found 20 faults against 21.
- **A narrow review finds more where it looks.** The whole-program review of D at high listed about six foreign-key faults.
- **No review finds everything.** Two of the cheaper reviews found a locking fault that both high ones missed.

Not tested: a second review by the planner. So this shows that another review is worth having. It doesn't show how much of the gain came from fresh eyes. Each version had one run.

## Corrections

- **An unfair answer key.** Six reports described two real faults or never settled the cause (6, 7, 9, 28, 39 and 47). Every "mistake" counted against Haiku, Luna and Sonnet in report reading was on one of these. The earlier claim that Sonnet misread 3 to 5 of 42 reports is withdrawn. These tests did not prove smaller models worse at interpretation. [Later tests](#model-and-effort-by-job) let Sonnet do it.
- **Runs without the rule loaded.** Three single-job runs on 23 December left the rule out by mistake. They are in the archive and not used here.
- **A stopped batch.** The final batch on 22 December stalled when the computer slept. All of it was run again.

## Not covered

- Codex chats, other than earlier runs with a Luna helper that showed no gain.
- Writing code where the thinking level changed the result. Opus wrote code well at low in every test, but the large app was not also written by Opus at a higher level.
- Chats whose length comes from many hours of real work. The long chats here were filled with this repository's own documents.
- More than two or three runs of any one case. Differences below about 15% should not be relied on.

## Published figures

Anthropic recommends Haiku 5.5 for high-volume work with outputs you can check, and higher effort for strict instruction following. Its own system card says Haiku invents facts more often than its other recent models. The research notes, with links, are in the archive as `small-models-research.md`.

## Raw material

`kept-data/benchmark-helpers-2026-12-23.zip` holds every script, input, answer key, result line and model log, 28,529 files. It stays on the owner's computer because the logs name local folders. Its hash is in `kept-data/MANIFEST.md`.

`kept-data/benchmark-effort-2026-12-23.zip` holds the same for the tests of model and effort by job and of what chats choose. The report review used private material, which is kept outside this repository. Only its scores are given here.

`kept-data/benchmark-own-level-2026-12-23.zip` holds the same for the tests of changing and choosing the thinking level.

`kept-data/benchmark-coding-2026-12-24.zip` holds the scripts, programs and logs for the coding problems, and the notes on other public coding tests.

`kept-data/benchmark-app-2026-12-24.zip` holds the large app: the specification, plan, all four versions, logs and hidden tests.

The long mixed chat used private sources, so its material is kept outside this repository.
