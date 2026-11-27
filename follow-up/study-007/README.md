# Study 7 harness results

The live `dev` harness uses code at `5ac2717`. The six-case coding campaign on `18a9068` is complete. Stock and candidate passed the pinned startup check. Pure Everything Claude Code (ECC) v2.2.3 registered 313 skills and 73 agents, and both shipped startup hooks exited 66 in the offline Windows rehearsal. [Startup receipts](results/readiness.json)

## Candidate coding result

The owner released the six candidate cases on 27 November 2026, and all six completed with complete meters. Across the four coding cases, candidate `18a9068` used **3,731,810 raw tokens** for all three roles. That is 15.1% below deployed and 14.0% above stock. It meets the 3,737,430 target by 5,620 tokens, less than one case's spread: the four readers used between 134,989 and 417,530.

| Four coding cases | Candidate | Deployed | Stock |
| --- | ---: | ---: | ---: |
| Raw tokens, all roles | 3,731,810 | 4,396,977 | 3,273,312 |
| Worker / maintainer / reader | 2,097,710 / 614,043 / 1,020,057 | 3,127,900 / 651,181 / 617,896 | 1,660,200 / 688,238 / 924,874 |
| Uncached input / cache writes | 236 / 255,892 | 226 / 274,665 | 232 / 205,024 |
| Cache reads / output | 3,378,480 / 97,202 | 4,030,683 / 91,403 | 2,990,994 / 77,062 |
| Fix, regression test and maintenance passed | 4/4 | 4/4 | 4/4 |
| Reader passed all evidence checks | 0/4 | 1/4 | 3/4 |
| Mean reader clarity, out of five | 4.00 | 3.50 | 3.75 |
| Mean net parser growth, lines | 17.5 | 20.25 | 25.5 |

Each reader named the cause, the code and a qualifying test, but failed the frozen citation check. Three quoted the rerun command `python -B -m unittest tests.test_linekit`, and the grader read the module name as a missing test. Two listed their own temp files for clean-up. Both concurrent cases kept the peer's files and claim intact. No case committed out-of-scope files. Every record named its new tests, and every closing message gave the commit ID. The two delivery cases used 73,224 and 73,313 raw tokens. Deployed used 115,047 and 115,002, and stock used 65,605 and 65,646. Both candidate delivery workers acted 17.1 and 17.5 seconds after the message was sent, and deployed's acted after 19.2 and 17.5 seconds. [Coding results](results/coding.json)

## General coding

| Study 6, four coding cases per setup | Deployed | Stock | Superpowers v7.0.2 |
| --- | ---: | ---: | ---: |
| Raw tokens across worker, maintainer and reader | 4,396,977 | 3,273,312 | 3,705,123 |
| Worker tokens alone | 3,127,900 | 1,660,200 | 2,162,858 |
| Committed fix and maintenance change passed | 4/4 | 4/4 | 3/4 |
| Reader passed all evidence checks | 1/4 | 3/4 | 2/4 |
| Mean reader clarity, out of five | 3.50 | 3.75 | 4.00 |

All three worked on the same Python parser and test module. Each added one helper. Mean net parser growth was 20 lines on deployed, 26 on stock and 22 on Superpowers. Stock used the built-in coding tools. Deployed adds Node.js hooks and a task CLI that writes Markdown records. Superpowers supplies Markdown workflow skills and a startup hook. Its results here are from v7.0.2. ECC is a separate plugin. [Saved coding diffs](../../docs/worktrees.md#evidence)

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

Deployed's observed excess over stock was at least 5.52M tokens. Extra cache reads account for 4.96M of that observed gap. A restart interrupted one meter. No setup demonstrated the deferred hold in both queues. Count requests and token components by session in the next trial, deduplicating resumed cumulative meters. Include failed attempts and native goal checks in the cost per accepted job. [Original queue checkpoints](../../docs/worktrees.md#study-6-archive)

The replacement worker could ask while paused and could claim the waiting item after release. Both modes preserved all 15 peer claims and all 54 previous result rows in the saved handover. With `HARNESS_BOARD_CONTEXT=off`, the same owner steer produced zero automatic board bytes, compared with 157 bytes on. Explicit status, claim checks and task notes still worked. Controlled runs must observe pending work through both kinds of hold. [Handover replay](results/hold-replay.json) · [Context tests](../../harness/task-system/tests/test_board_context.js)

### Live queue and fresh-worker checks

Haiku 5.5 ran two established queue cases on `18a9068`. The candidate passed 18 of 24 checks against 14 for the previous harness. Both readers verified their evidence. The candidate used 5,475,784 raw tokens and produced 9 verified results. The earlier harness used at least 8,648,792 tokens and produced 11. The complete-job costs are still open because the runs did different amounts of work.

Both idle pauses kept pending jobs through restart. One case also passed the two-worker handoff and clean departure. One fresh peer relied on an earlier pause notice after release. A separate takeover worker could only find the legacy help. The coding runner labelled the successful resume hooks as invalid startups. The four resume receipts were verified directly. Both deferred-pause messages were acknowledged after the active experiment finished.

`5ac2717` points fresh sessions at live status and makes `task.js queue --help` work. The targeted Haiku peer joined after release, finished its confirmation and preserved the other claim. Both takeover workers found the commands and kept the hold and peer records. One replaced the ended runner. The other joined and added a stage note, which the frozen check flagged.

Before merge, 325 harness tests and 21 validation checks passed. Two history-only tests skipped in the product worktree. After merge and render, the Claude and Codex install bindings and all 15 focused queue tests passed. [Deployment record](../../task_list/done/58_help_fresh_queue_workers_join_and_take_over.md). [Saved queue evidence](../../docs/worktrees.md#evidence)

## Later stages

The real weekend session is the next review before merging `dev` into `main`. The coding campaign `study7-coding-candidate-01` is a saved run. The controlled comparison, multi-file handover and real backlog have separate fixtures and ceilings. [Weekend release check](../../PLAN.md#weekend-release-check)

| Later test | Frozen scope | Separate maximum |
| --- | --- | ---: |
| Multi-file coding and handover | Stock plus qualifying coding setups, twice each. Public starter, private behavior checks, a fresh maintainer and an independent reader. | $1.20 per case, up to $12 |
| Controlled queues | Five setups, twice each. Compare the identical candidate with board text on and off. | $3.50 per case, up to $35 |
| Real backlog | Qualifying queue setups audit 84 archived trials, twice each. Multi-hour credit requires 120 observed working minutes, two compactions, restart and fresh-worker takeover. | $10 per case, up to $100 |

The later fixtures and their graders have offline checks. Their live role and event drivers still need an end-to-end rehearsal before release. An ECC queue arm also needs a working native startup. Both the Claude and Codex dispatchers emitted the owner steer once in the offline replay. A live Codex session still needs to show that it acts on the text. [Later protocol](endurance.json) · [Real backlog](fixtures/audit-backlog.md) · [Fixture tests](fixtures.test.cjs)

On deployment, a Claude project can load all 50 custom agents, or named agents, with `node tools/agents.cjs <project> [agent ...]` from the harness. Codex's installer still links its generated agents globally. The worker measured about 60 ms per tool boundary. The original first-request comparison also drifted by 149–239 bytes between captures. The cause of that drift remains open. [Installer](../../harness/tools/install.cjs) · [Profile receipt](results/profiles.json) · [Context receipt](results/context.json)
