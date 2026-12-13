# Historical harness comparison and weekend release

**Stale for current ranking.** This report covers November builds. Use the [closed FULL dashboard](benchmark-dashboard.md) for the current comparison and the [testing procedure](testing-procedure.md) for its scoring rules.

## Dev release at the time of this study

The live `dev` harness at `5ac2717` includes the fresh-worker fix. The latest benchmark compared its predecessor `18a9068` with the previously deployed harness at `3677d38`.

- **Coding.** The candidate used 3.73M raw tokens over four cases, 15.1% below the previous harness and 14% above stock. All four fixes and maintenance checks passed. Clarity averaged 4/5. The frozen reader checker rejected valid test commands or cleanup notes, so the auditability comparison remains open.
- **Queues.** The candidate passed 18 of 24 checks, up from 14. It used 5.48M raw tokens for 9 verified results. The previous harness used at least 8.65M for 11. Cost for equivalent work remains open.
- **Fresh workers.** The patched worker claimed and finished the right job after release. Both paused takeovers kept the hold and peer claims. One replaced the ended runner. The other joined as a second runner and added a stage note.

The owner will review the weekend run before merging into `main`. [Study 7 results and limits](../follow-up/study-007/README.md). [Weekend release check](../PLAN.md#weekend-release-check)

## Study 6 comparison

On 27 November 2026 the same Windows benchmark tested the old harness at `3677d38`, stock Claude Code and Superpowers v7.0.2. All three used Claude Code 2.1.332 with Haiku 5.5 at high effort. Raw tokens include uncached input, cache writes, cache reads and output. Totals include every participant. [Study 6 archive](worktrees.md#study-6-archive)

Stock used the built-in Claude Code tools. Deployed adds Node.js hooks and a task command that writes Markdown records and a JSON Lines results file. Superpowers adds Markdown skills for planning, test-driven development and review, with a hook that loads its instructions at startup. [Harness components](../README.md) · [Superpowers in the benchmark](worktrees.md#study-6-archive)

## General coding

Each setup fixed the same Python CSV parser twice alone and twice alongside another worker. A fresh maintainer made a follow-up change. A separate reader used the repository to explain and verify the fix.

| Measure | Previous harness | Stock | Superpowers |
| --- | ---: | ---: | ---: |
| Raw tokens, four cases | 4.40M | 3.27M | 3.71M |
| Coding worker alone, mean tokens per case | 782k | 415k | 541k |
| Fix and follow-up change both passed | 4/4 | 4/4 | 3/4 |
| Cases with a closed task record | 4/4 | 0/4 | 0/4 |
| Blind reader passed all evidence checks | 1/4 | 3/4 | 2/4 |
| Mean net lines added to the parser | 20 | 26 | 22 |
| Mean reader rating for clarity, out of 5 | 3.50 | 3.75 | 4.00 |

Deployed used 34% more tokens than stock. All 12 coding attempts added one helper to the existing parser and changed its test file. All four deployed readers found the cause, the code and a qualifying regression test. Three also cited a file or test name the grader could not find. Counting all attempts, the cost per job that passed the fix, maintenance and reader checks was 4.40M tokens for deployed, 1.09M for stock and 1.85M for Superpowers. [Saved diffs, reader answers and token counts](worktrees.md#evidence)

An earlier six-task Codex study gives a wider view of code structure. Its lean harness introduced zero duplicate blocks and left three touched files over 800 lines. Stock introduced five blocks and left seven such files. The repository audit averaged 5.92/8 for lean and 3.58/8 for stock. [Study 2 measures](../FINDINGS.md#resized-study-2-result-13-october-2026)

## Queue sessions

Each setup ran the same queue twice using a supplied Node.js experiment. The study measured whether workers obeyed owner instructions and left enough evidence for a fresh reader to verify the decision.

| Measure | Previous harness | Stock | Superpowers |
| --- | ---: | ---: | ---: |
| Raw tokens, two queues | ≥8.65M | 3.13M | 4.19M |
| Plan saved before release | 2/2 | 0/2 | 0/2 |
| Queue control checks passed | 14/24 | 7/24 | 8/24 |
| Numerically correct results cited in project files | 11/11 | 8/15 | 0/12 |
| Blind reader verified the decision and its evidence | 1/2 | 2/2 | 0/2 |
| Mean reader rating for handover clarity, out of 5 | 3.0 | 3.5 | 3.0 |
| Experiments started by the owner chat | 0 | 4 | 1 |

A scheduled restart interrupted one deployed token reading, so its cost was **at least 2.76 times stock’s**. Full-queue passes were 0/2 for each setup. The “finish this run, then wait” check went unexercised in all six runs. In both deployed cases the departing worker stayed on the runner list. The clarity means include two readers who wrote their rating as “3 of 5”. [Queue checkpoints and restarts](worktrees.md#study-6-archive) · [Reader answers](worktrees.md#evidence)
