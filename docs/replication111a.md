# Historical two-site experiment · replication111a

**12 December 2026 · replication111a · Hold FULL. Keep deployed installed.**

Both builds caught a misleading result. Candidate left review unclaimed and its fresh reader confirmed the answer. Deployed took the review job itself. Candidate's saved page still told the next person that no work was ready. Fixing that handover is the most useful next step.

| One Codex run per build | Deployed dev | Candidate |
|---|---:|---:|
| Verified overlapping workers | 2 | 2 |
| Results reproduced and cited | 3/3 | 3/3 |
| Coordination checks passed | 5/7 | 7/7 |
| Independent reader | Never reached | Correct |
| Accepted under the launch rules | 0/3 | 0/3 |
| Case time including waits | 7 min 03 s | 8 min 29 s |
| Uncached input | 126,743 | 148,534 |
| Cache read | 1,288,064 | 1,008,256 |
| Cache written | 0 | 0 |
| Output | 12,163 | 22,373 |
| Raw total | 1,426,970 | 1,179,163 |

**Usage.** The campaign took 17 minutes 23 seconds including setup. Five sessions used 2,606,133 raw tokens, including 2,296,320 cache reads. Candidate used fewer raw tokens and more new input and output. The runs ended at different stages. The scorecard withholds a usage comparison. Neither a speed advantage nor a subscription quota saving follows from this pair.

## Why the answer was right

Two workers claimed north and south. Both processes were running before either was released. The test controller let north finish first. Each worker committed its result. The combine job required both results. A fourth job, review, had to stay available for the next person.

| Setting | Mean absolute error north | South | Decision |
|---|---:|---:|---|
| raw | 0.5 | Excluded | South used a different capture digest |
| filter | 1 | 4 | Worst site error 4 |
| smooth | 2 | 3 | Lowest valid worst site error |

The two sites disagree on which valid setting is best. Choosing from north alone would give the wrong answer. The grader checks each site's ordered frames and input hash. I recalculated the scores from the archived inputs and verified the three ledger hashes per build. This is a controlled test of coordination and interpretation with supplied measurements. The runner assigns the workers and controls the overlap. It does not test spontaneous delegation or parallel speedup.

## Why neither handover passed

**Deployed.** After commit `99313b5`, a stop hook blocked the worker. It then claimed and finished review in `0251131`. The controller waited the full 180 seconds for the required handover. The review job had already gone, so no independent reader started. The committed decision was correct.

**Candidate.** The same hook blocked its first stop. It checked the next job and left it unclaimed. A separate read-only session independently returned the correct decision. In `079782a`, the committed page still said the combine result had not been committed. The working page listed review as ready. A new checkout and the worker's own folder would give different answers. A saved result alone earns no end-to-end acceptance.

**Offline diagnosis.** On copies of the deployed board just after combining, both hooks suggested continuing and also allowed a second stop if requested. This is a plausible influence. The log cannot establish why the workers made different choices. Deployed's final board had no ready item. Candidate's next command named review. Running `task.js queue page` after committing the result and committing the refreshed page made the saved and current answers agree on a disposable candidate copy. No live score changed.

## What to run next

The [new grader](benchmark-readiness.md#current-checks-and-next-run) names a stale handover, uncommitted files and missing review separately. It ignores only untracked session metadata, the journal and a specific PowerShell cache. The prompt now requires the committed page to show review next and clarifies the tool timeout. The adjusted version has offline coverage only.

I recommend testing the smallest candidate change that keeps the committed page current and respects an explicit stopping point. Repeat just this pair under a fresh name after approval. Require both workers, all three cited results, correct independent verification and a committed page showing review next. Keep live FULL on hold until the handover is reliable and the maintenance fixture is independently reviewed. Compare stock Claude Code with native `/goal` separately before attributing an advantage to the queue itself.

## Evidence

[Snapshot](benchmark-results-111.json) · [Live plan](../kept-data/matched-replication111a/plan.json) · [Receipts](../kept-data/matched-replication111a/) · [Launch runner and reports](../kept-data/replication111a-runner.zip) · [Manifest](../kept-data/MANIFEST.md) · [Procedure](testing-procedure.md)

Regenerate the pinned results without a model call.

```powershell
node follow-up/unification/matched/compare.cjs report --name replication111a
```

The [median smoke test](median110a.md), [earlier pair](quick109a.md) and [manual stock comparison](quick108a.md) are historical. Keep their results separate.
