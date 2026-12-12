# Run the December harness tests

From this folder on the benchmark PC, run `node run.cjs test` for the offline checks or `node run.cjs status` for the live comparison. The runner uses the frozen deployed copy and candidate `374a232`. The quick tests export the candidate into a disposable directory.

Overnight runs are unattended. Keep missing approvals in the handover and continue with eligible profiles. Leave review windows and attention requests for a person who starts a review at the PC.

| Command | What it does |
| --- | --- |
| `node run.cjs prepare` | Verify the pinned Codex executables, December profile bindings and deployed archive. Stage the separate comparison ledger. |
| `node run.cjs test` | Run the runner tests, the affected queue regressions and the candidate installer tests. Uses zero model turns. |
| `node run.cjs smoke` | Check the installed tool bundle and independent grader, then write, commit and read back a file in the worker sandbox. Uses zero model turns. |
| `node run.cjs check` | Check the native command host, offline grader and all four profile inventories. Use `check stock` or another profile name to check one. |
| `node run.cjs review deployed` or `review candidate` | Open the disposable profile in Codex. Type `/hooks`, review the four displayed commands, then exit with `/quit`. The command checks the result. |
| `node run.cjs start` | Start the repaired comparison in a fresh 110-minute window. The clock is saved once. |
| `node run.cjs resume` | Start the next eligible trial and repeat. Keep completed receipts, replay a missing audit grade and charge interrupted attempts. |
| `node run.cjs status` | Show the profile owner, last checks, active trials, completed grades, tokens, spend and deadline. |
| `node run.cjs recover` | Reconcile a stopped controller against its native logs. Active processes retain their lock. |

The worker and stock reader both need a passing native check. Codex records hook trust against the source and definition. The two Fyld copies currently use the same four entries in the disposable profile. After switching copies, `resume` checks the selected copy again. Review the exact definition Codex displays if its status changes. A review window owns the profile until it closes. [Codex hook review](https://developers.openai.com/codex/hooks)

Each run keeps its saved deadline across restarts. The $3.40 cumulative ceiling includes earlier attempts. Exit code 2 from `resume` means work remains and a prerequisite or budget stopped it. Partial coverage can change the order in which trials finish. Use the recorded start times when comparing orders. The final SlopCodeBench and orchestration tests have their own queue item and require a selected candidate. [Frozen limits](../../kept-data/2026-12-04-freeze.json) · [Final benchmark](../../task_list/queue/final-benchmark.md)
