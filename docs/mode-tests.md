# Fast and cheap modes: what the tests showed

Tests run on 23 December 2026 behind `task.js mode`. The rules are in `harness/core/AGENTS.md` under Modes, and in `harness/core/rules/mode-*.md`. Chats ran on Opus 5.6 at medium effort in Claude Code unless stated. Costs are the list-price figures Claude Code reports.

| Mode | Measured benefit | Measured cost |
|---|---|---|
| Fast | Bulky reading and drafting in about two-thirds of the time | The chat ends about 30,000 tokens longer after each bulky job |
| Cheap | About half the cost with the chat on Sonnet, or on fact-finding | Fact-finding took three times as long |

## Fast and cheap

Mean of two runs in a short chat. Apart from one draft in normal mode and one in cheap mode that left out a disputed cause, every answer was right.

| Job | Normal | Fast | Cheap |
|---|---|---|---|
| Judge 15 reports | $0.28, 29 s | $0.30, 18 s | $0.26, 27 s |
| Find 8 facts in code | $0.26, 24 s | $0.24, 18 s | $0.14, 75 s |
| Draft six sections | $0.45, 73 s | $0.43, 47 s | $0.41, 62 s |
| Write four modules | $0.27, 64 s | $0.34, 51 s | $0.27, 65 s |

**A whole conversation on Sonnet.** The twelve-message conversation in [the helper tests](helper-choice-tests.md) cost $1.31 and $1.38 on Sonnet, against $2.41–2.71 on Opus, and took 305 and 349 s against 290–345 s. Every answer was right except the draft. There Sonnet described the causes in its own words, though the user had fixed five names for them. A chat can't switch its own model, so cheap mode asks the user to.

## Not covered

- Codex chats.
- Long chats and real work lasting many hours.

Careful mode, traceable mode and a list of key facts given back after compaction were tested the same day. Careful mode and key facts showed no gain. All three are held back.

## Raw material

`kept-data/benchmark-modes-2026-12-23.zip`, on the owner's computer only, holds the scripts, inputs, results and logs. Its hash is in `kept-data/MANIFEST.md`.
