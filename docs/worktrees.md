# Worktrees and recovery

12 December 2026. The primary checkout supplies the installed harness. Its detached revision `19a7656` plus the local kept-data rule matches the harness on `dev`. Leave the live files and board in place. Work on `candidate` in `private/candidate-review`. See the [comparison and release rules](qualification.md).

Local refs under `refs/archive/2026-12-12/` preserve the seven original branch tips by name. Run `git for-each-ref refs/archive/2026-12-12` to list them. The merge preview and installed CLI checkouts remain at `374a232` and `c6cdbe0` with detached heads. The merged history retains each original board at its own commit.

## Study 6 archive

The contained Study 6 branch tip `79db5bc` is pinned at `refs/archive/2026-11-27/study6-contained-retest`. Its nine branch-only commits include the frozen runner at `7a98667`, the final report at `802264b` and the tested session-page candidate at `9170938`.

```powershell
git show refs/archive/2026-11-27/study6-contained-retest:follow-up/study-006/results/overnight-report.md
git show 7a98667:follow-up/study-006/protocol.json
git worktree add --detach ../study6-archive refs/archive/2026-11-27/study6-contained-retest
```

The merged planning branch ended at `5ac2717`. Its local draft and worktree state are pinned in the `context-on-demand-local` stash under the same archive prefix. The ignored files and the original draft have verified byte copies in `private/worktree-archive-2026-11-27/`. That folder includes the Study 5 blind keys and a SHA-256 manifest.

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

The live checkout keeps its skill-sync trash on disk. The archived worktree copies retain the generated files and validation receipts from both retired checkouts.

## Evidence

The tracked ZIP contains `fourway.json`, `historical.json`, the two startup summaries, the two original probe scripts and the 66-test TAP receipt. All seven archive entries matched their source SHA-256 hashes. The probe scripts retain the Windows paths used for the measurement. [Decision evidence](../archives/study-006-decision-evidence.zip) · [Preference review](study-6-preference-review.md)

The complete Study 6 scores and schedules live in `private/study-006-contained-13/` on this PC. Its `coding-records/` folder holds the four deployed examples. The latest queue and fresh-worker scores and schedules live under `private/study-007-weekend-2026-11-27/`. The weekend archive includes a SHA-256 manifest. [Published comparison](current-harness-comparison.md)

| File | SHA-256 |
| --- | --- |
| `four-way-results.json` | `207e68d99e3e28d2ab8a14e4fbb6ec601e0085167ee42adf84fbe2fa47a1428a` |
| `four-way-frozen.json` | `ea2e1b7a8b2db43637d84de034dbb370b4513aef1888cea28de3deb1dad05454` |
| `historical-results.json` | `314f7120e6f885ea285ae7d7db63be5ec14fb22831253768482814da19eeef54` |
| `historical-frozen.json` | `8511cfae767b6661bd840cb443e09fad5e8f21bf47ba2491637737ab89cc1d1c` |
