# Next harness tests

The next release can run **six candidate cases for at most $5.30**. Candidate `18a9068` and the stock reader passed the pinned Windows startup check. Pure Everything Claude Code (ECC) v2.2.3 registered 313 skills and 73 agents. Both shipped startup hooks exited 66 in two offline rehearsals, with no diagnostic text. The full 12-case comparison costs at most $10.60 and requires those hooks to pass. The installed harness is `3677d38`. [Native receipts and eligible cases](results/readiness.json)

## General coding

| Study 6, four coding cases per setup | Deployed | Stock | Superpowers v7.0.2 |
| --- | ---: | ---: | ---: |
| Raw tokens across worker, maintainer and reader | 4,396,977 | 3,273,312 | 3,705,123 |
| Worker tokens alone | 3,127,900 | 1,660,200 | 2,162,858 |
| Committed fix and maintenance change passed | 4/4 | 4/4 | 3/4 |
| Reader passed all evidence checks | 1/4 | 3/4 | 2/4 |
| Mean reader clarity, out of five | 3.50 | 3.75 | 4.00 |

All three worked on the same Python parser and test module. Each added one helper. Mean net parser growth was 20 lines on deployed, 26 on stock and 22 on Superpowers. Stock used the built-in coding tools. Deployed adds Node.js hooks and a task CLI that writes Markdown records. Superpowers supplies Markdown workflow skills and a startup hook. Its results here are from v7.0.2. ECC is a separate plugin. [Saved coding diffs](../../../../TaskSystemAudabilityHarness/private/study-006-contained-13/four-way-results.json)

All four deployed readers identified the cause, code and a qualifying test. Three also cited an unresolved name. Across four readers the clarity deficit against stock was one rating point in total. Superpowers earned 4/5 on every clarity rating. Its three accepted fixes survived the maintenance change. The deployed worker alone used 1.88 times stock's tokens. Including the other roles brings the excess to 34%. Extra cache reads accounted for 1,039,689 of the 1,123,665 additional tokens. [Study 6 evidence review](../../docs/study-6-preference-review.md)

Run two delivery cases, two ordinary fixes and two fixes alongside a peer. The runner checks all 43 original input hashes before applying the Study 7 changes and verifies the archived stock and deployed results. The model is Haiku 5.5 at high effort on Claude Code 2.1.332. The separate stock maintainer and reader, fixture, prompts, token accounting and per-role dollar limits come from Study 6. The private grader ran the committed tree in its own Windows AppContainer. Its rehearsal failed the seeded CSV bug, passed the independent fix, and observed the new test fail on the old code and pass on both fixes. [Frozen cases](trials.json) · [Rehearsal](results/readiness.json)

To qualify on the original coding tasks, all four fixes and maintenance changes must pass with peer work intact. The 15% whole-job savings target is **3,737,430 raw tokens or fewer** across the four coding cases, including every role. Report delivery cost separately. Keep the original reader grade for historical comparison. On the added multi-file task, grade explicit evidence, independently rerun the named test, and rate clarity and module responsibilities separately. The profile-only measurement of 66,928 bytes was taken at `2022194`. Its 35.8% reduction from deployed describes the first request. Whole-job savings on the new revision require live trials. [Profile measurements](results/profiles.json) · [Multi-file fixture and scoring](endurance.json)

## Queue sessions

| Study 6, two queues per setup | Deployed | Stock | Superpowers v7.0.2 |
| --- | ---: | ---: | ---: |
| Raw tokens, all roles | ≥8,648,792 | 3,132,273 | 4,186,120 |
| Owner control checks passed | 14/24 | 7/24 | 8/24 |
| Numerically correct results cited in the project | 11/11 | 8/15 | 0/12 |
| Runs the owner chat started | 0 | 4 | 1 |

Deployed's observed excess over stock was at least 5.52M tokens. Extra cache reads account for 4.96M of that observed gap. A restart interrupted one meter. No setup demonstrated the deferred hold in both queues. Count requests and token components by session in the next trial, deduplicating resumed cumulative meters. Include failed attempts and native goal checks in the cost per accepted job. [Original queue checkpoints](../../../study6-contained-retest/follow-up/study-006/results/overnight-report.md#queue-checkpoints)

The replacement worker could ask while paused and could claim the waiting item after release. Both modes preserved all 15 peer claims and all 54 previous result rows in the saved handover. With `HARNESS_BOARD_CONTEXT=off`, the same owner steer produced zero automatic board bytes, compared with 157 bytes on. Explicit status, claim checks and task notes still worked. Controlled runs must observe pending work through both kinds of hold. [Handover replay](results/hold-replay.json) · [Context tests](../../harness/task-system/tests/test_board_context.js)

## Release and later stages

From this worktree, `node follow-up/study-007/coding.cjs prepare` repeats the credential-free rehearsal. It creates disposable homes under `C:\tmp\h6`, uses the frozen CLI and ECC archives, and writes the eligible campaign ID to the receipt. After the owner releases six cases, run the following command. It restages the pins and refuses a mismatched receipt or an existing campaign.

```powershell
node follow-up/study-007/coding.cjs run study7-coding-candidate-01
```

Case results go to `C:\tmp\h6\study7-coding-candidate-01\results.json`. The worker checkout excludes transcripts, hidden tests and grader logs. A full release uses `study7-coding-01` only after a rehearsal passes all three profiles and the grader.

| Later test | Frozen scope | Separate maximum |
| --- | --- | ---: |
| Multi-file coding and handover | Stock plus qualifying coding setups, twice each. Public starter, private behavior checks, a fresh maintainer and an independent reader. | $1.20 per case, up to $12 |
| Controlled queues | Five setups, twice each. Compare the identical candidate with board text on and off. | $3.50 per case, up to $35 |
| Real backlog | Qualifying queue setups audit 84 archived trials, twice each. Multi-hour credit requires 120 observed working minutes, two compactions, restart and fresh-worker takeover. | $10 per case, up to $100 |

The later fixtures and their graders have offline checks. Their live role and event drivers still need an end-to-end rehearsal before release. An ECC queue arm also needs a working native startup. Both the Claude and Codex dispatchers emitted the owner steer once in the offline replay. A live Codex session still needs to show that it acts on the text. [Later protocol](endurance.json) · [Real backlog](fixtures/audit-backlog.md) · [Fixture tests](fixtures.test.cjs)

On deployment, a Claude project can load all 50 custom agents, or named agents, with `node tools/agents.cjs <project> [agent ...]` from the harness. Codex's installer still links its generated agents globally. The worker measured about 60 ms per tool boundary. The original first-request comparison also drifted by 149–239 bytes between captures. The cause of that drift remains open. [Installer](../../harness/tools/install.cjs) · [Profile receipt](results/profiles.json) · [Context receipt](results/context.json)
