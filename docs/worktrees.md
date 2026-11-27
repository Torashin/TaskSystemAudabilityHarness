# Worktrees and recovery

27 November 2026. The planning worktree has a historical folder name because it is open in this session. Its Git branch identifies the work. Run `git worktree list` from any of the three checkouts.

| Role | Checkout under James’s Documents folder | Branch and starting point |
| --- | --- | --- |
| Installed harness | `TaskSystemAudabilityHarness` | `dev` at `3677d38`. Its tracked harness tree is `bda0b3b7dc94f9f68faf376a9526833eca8c49ed`. |
| Next adjustments | `TaskSystemAudabilityHarness.worktrees/study-5-harness-plan` | `plan/context-on-demand`, based directly on `3677d38`. The plan, board and decision receipts live here. |
| Frozen study | `TaskSystemAudabilityHarness.worktrees/study6-contained-retest` | `7a98667` is the tested runner. `802264b` saves the finished report. The branch tip `79db5bc` also marks both campaigns complete in the index. `9170938` is the tested session-page candidate. |

Local `main` and the only branch reported by the remote, `origin/main`, were at `3dc340a`. The deployed and candidate histories diverged at `353db80`. The study branch contains the historical candidates, so the plan can reuse the benchmark and decide individual product changes on their evidence. [Product plan](../PLAN.md) · [Finished report](../../study6-contained-retest/follow-up/study-006/results/overnight-report.md)

## Parked work

The two pilot checkouts shared `8cab8f6`. The queue-cost checkout was clean. The four-way overnight checkout had a separate planning board. Their directories were retired after checking tracked, untracked and ignored files. The original Study 5 branch and both pilot branch names were retired after checking ancestry and pinning their tips. The old boards retain their original task owners and statuses.

All the recovery names below are under `refs/archive/2026-11-27/` in the local repository. Stash positions can move. The names and object IDs below identify the saved contents.

| Recovery name | Object | Contents |
| --- | --- | --- |
| `trial-drafts` | `ff962d8` | 74 changed or untracked files on `37670e0`, including the trial-10 runner, diagnostic receipts, original preference review and task 49. |
| `overnight-board` | `6bbf8d4` | 17 files on `8cab8f6`, including the superseded schedule and open records 49 and 50. |
| `production-review` | `b4e1961` | Historical Studies 3 and 4 production review from the live checkout. |
| `study4-drafts` | `e7fbf62` | Pre-existing stash of the Study 4 report, run evidence and record 31. |
| `task23-legacy` | `6f95fe8` | Pre-existing stash of the task 23 audit copies. Its implementation is in the history of `dev`. |
| `study5-base` | `37670e0` | Original tip of `study-5-harness-plan`. |
| `pilot-base` | `8cab8f6` | Original tip of `study6-four-way-overnight` and `study6-queue-cost-retest`. |

The 92 files in the three new stashes were checked individually against their pre-stash Git blobs. To inspect the inventory, run `git for-each-ref refs/archive/2026-11-27`. These commands recover the trial drafts on their original parent in a new worktree.

```powershell
git worktree add --detach ../recover-study6-trial 'refs/archive/2026-11-27/trial-drafts^1'
git -C ../recover-study6-trial stash apply refs/archive/2026-11-27/trial-drafts
```

The live skill-sync trash and the two existing Study 5 blind keys were kept on disk. Repository-local Git excludes cover those paths. Generated harness files stay in their original checkouts.

## Evidence

The tracked ZIP contains `fourway.json`, `historical.json`, the two startup summaries, the two original probe scripts and the 66-test TAP receipt. All seven archive entries matched their source SHA-256 hashes. The probe scripts retain the Windows paths used for the measurement. [Decision evidence](../archives/study-006-decision-evidence.zip) · [Preference review](study-6-preference-review.md)

The complete scored JSON and frozen schedules are copied into `private/study-006-contained-13/` in the installed repository, outside the harness and ignored by Git. Its `coding-records/` folder holds the four deployed examples cited in the review. The original per-case receipts remain under `C:/tmp/h6/`. The hashes below identify the durable local score files and schedules.

| File | SHA-256 |
| --- | --- |
| `four-way-results.json` | `207e68d99e3e28d2ab8a14e4fbb6ec601e0085167ee42adf84fbe2fa47a1428a` |
| `four-way-frozen.json` | `ea2e1b7a8b2db43637d84de034dbb370b4513aef1888cea28de3deb1dad05454` |
| `historical-results.json` | `314f7120e6f885ea285ae7d7db63be5ec14fb22831253768482814da19eeef54` |
| `historical-frozen.json` | `8511cfae767b6661bd840cb443e09fad5e8f21bf47ba2491637737ab89cc1d1c` |
