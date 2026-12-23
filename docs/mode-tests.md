# Fast, cheap and traceable modes: what the tests showed

Tests run on 23 December 2026 behind `task.js mode`. The rules are in `harness/core/AGENTS.md` under Modes, and in `harness/core/rules/mode-*.md`. Chats ran on Opus 5.6 at medium effort in Claude Code unless stated. Costs are the list-price figures Claude Code reports.

| Mode | Measured benefit | Measured cost |
|---|---|---|
| Fast | Bulky reading and drafting in about two-thirds of the time | The chat ends about 30,000 tokens longer after each bulky job |
| Cheap | About half the cost with the chat on Sonnet, or on fact-finding | Fact-finding took three times as long |
| Traceable | A fresh reader can say what was decided, corrected and concluded, and why | About 5 s a message in a quick chat, nothing measurable on longer work |

## Fast and cheap

Mean of two runs in a short chat. Apart from one draft in normal mode and one in cheap mode that left out a disputed cause, every answer was right.

| Job | Normal | Fast | Cheap |
|---|---|---|---|
| Judge 15 reports | $0.28, 29 s | $0.30, 18 s | $0.26, 27 s |
| Find 8 facts in code | $0.26, 24 s | $0.24, 18 s | $0.14, 75 s |
| Draft six sections | $0.45, 73 s | $0.43, 47 s | $0.41, 62 s |
| Write four modules | $0.27, 64 s | $0.34, 51 s | $0.27, 65 s |

**A whole conversation on Sonnet.** The twelve-message conversation in [the helper tests](helper-choice-tests.md) cost $1.31 and $1.38 on Sonnet, against $2.41–2.71 on Opus, and took 305 and 349 s against 290–345 s. Every answer was right except the draft. There Sonnet described the causes in its own words, though the user had fixed five names for them. A chat can't switch its own model, so cheap mode asks the user to.

## Traceable

The chat keeps `logbook.md` beside the work and adds a dated line when something of note happens. The test was a leak comparison of two seals, with a run left out, a reading corrected and the kind of average changed twice. Each range covers three runs.

| Job | Normal | Traceable |
|---|---|---|
| Five quick questions, 40 readings | 27–32 s, $0.28–0.32 | 54–59 s, $0.42–0.43 |
| Five quick questions, 1,200 readings | 28–30 s, $0.32–0.35 | 49–55 s, $0.41–0.44 |
| Write a report script and change it twice | 63–67 s, $0.44–0.46 | 59–72 s, $0.43–0.48 |

- **Records.** A new chat given only the folder named who asked for the change to medians in all three traceable runs of the script job. In normal mode it could in one of three. After quick questions, normal mode leaves no record at all.
- **Earlier versions.** The first logbook rule also asked for a saved script behind each result. That brought a task record with each script, and the five questions took 88–92 s. The rule now asks for the logbook only, so the code behind a one-off sum is described but not kept.
- **Late change.** One run logged a result before working it out, then corrected it. The rule now forbids that. The installed version was run twice after the change and logged no wrong result.
- **Offers.** Chats offered the mode in 4 of 4 jobs that someone would retrace, and in 0 of 4 routine ones.
- **Stalls.** Three of 26 logbook runs lost about two minutes to a stray `cat` typed before a script, which waits for input. It also happened once in an earlier test without a logbook. The cause is not known.

## Not covered

- Codex chats.
- Long chats and real work lasting many hours.

Careful mode and a list of key facts given back after compaction were tested the same day. Neither showed a gain, and both are held back.

## Raw material

`kept-data/benchmark-modes-2026-12-23.zip` and, for the logbook, `kept-data/benchmark-logbook-2026-12-23.zip` hold the scripts, inputs, results and logs. They are on the owner's computer only. Their hashes are in `kept-data/MANIFEST.md`.
