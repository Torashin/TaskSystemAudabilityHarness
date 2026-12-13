# Verify the closed campaign

**FULL coordination112b stopped after case 52. Do not resume.** The owner kept the spending stop. The [closure](../kept-data/matched-coordination112b/closed.json) records the final receipt and report hashes. The [case list](benchmarks/coordination112b/recovery.md) names the 24 unattempted cases. See the [decision](benchmark-dashboard.md).

From the isolated candidate checkout with its retained evidence, run these offline checks.

```powershell
node follow-up/unification/matched/compare.cjs status --name coordination112b
node tools/audit-matched.cjs coordination112b
```

Expect 52 verified receipts, 89 sessions and at least 79,980,651 tokens. The last case was `dag_execution-2-1-claude-ordinary-dev`. Keep the [snapshot](../kept-data/coordination112b-final.zip), [archives](../kept-data/matched-coordination112b/) and [manifest](../kept-data/MANIFEST.md) together. They stay local. A clone alone cannot recover this evidence.

## Median calibration parallel115a

**Closed after case 1. Do not resume.** The RAM margin stopped admission before case 2. Local status reports 463 seconds elapsed, zero remaining allowance and 11 unattempted cases. Audit should find one session and 209,311 tokens. Keep the [calibration dashboard](parallel115a.md) separate. The commands below identify the original launch and its recovery path. Never repeat a live launch or reopen a stopped pilot.

```powershell
node follow-up/unification/matched/compare.cjs calibration --dry
node follow-up/unification/matched/compare.cjs calibration --simulate
node follow-up/unification/matched/compare.cjs calibration
node follow-up/unification/matched/compare.cjs calibration --live
node follow-up/unification/matched/compare.cjs status --name parallel115a
node tools/audit-matched.cjs parallel115a
```

The following recovery procedure applied only before closure. After a power loss, check status first. Keep the local manifest, matched-stress115a, matched-parallel115a and private scratch folders. Leave the lock in place. Only a dead controller with verified prior rounds, time remaining and no interrupted calls or safety stop may continue. Use this single resume command.

```powershell
node follow-up/unification/matched/compare.cjs resume --name parallel115a
```

A complete outcome and archive can seal without a model call. Preserve fragments and full reservations for all other interrupted calls. Check the local docs/benchmarks/parallel115a dashboard and each review against the receipts. Do not substitute a narrower round.

## Historical recovery decisions

**Resumed from case 14.** The owner approved [verified cutoffs before a provider cost arrives](../kept-data/matched-coordination112b/revision-3.json) after case 13. The [runner](../kept-data/coordination112b-cutoff.zip) keeps the cost unknown and reserves the full allowance. Missing costs without a confirmed cutoff and reported overages still block starts.

**After case 1.** See the [recovery page](benchmarks/coordination112b/recovery.md) for the last verified case. The owner approved [one change to admission after case 1](../kept-data/matched-coordination112b/continuation.json). An interrupted Codex or Claude turn can pass the spending gate only when archived evidence proves a controller cutoff and reconciles the reported usage. Keep the failed grade and full allowance. Exclude the pair from savings. An interrupted runner, missing evidence or other incomplete meter still blocks launches.

Case 5 retains its original infrastructure receipt and a [separate offline grade](../kept-data/matched-coordination112b/regrade.json). The [grader](../kept-data/coordination112b-grader.zip) and [steering revision](../kept-data/coordination112b-steering.zip) plus [Claude verification](../kept-data/coordination112b-claude.zip) are retained. The runner verifies the plan and amendment chain before launching. Both graded and no-submission failures need the same controller evidence. `node tools/regrade-112.cjs` reproduces the grade offline. Never overwrite the sealed correction.

[Research restarts](../kept-data/coordination112b-research.zip) use one cumulative session meter. [Revision 5](../kept-data/coordination112b-resolve.zip) verifies the saved commits when unrelated commits change the candidate branch. [Revision 6](../kept-data/coordination112b-batch.zip) matches grouped Claude acknowledgements by ID. Do not reset the branch.

Work in the candidate-review checkout. Read [the plan](benchmark-plan.md) and use the campaign-specific recovery page below. Keep dev c423e6b and candidate 1ab06c4 frozen. Leave the old qualification board untouched.

Do not resume the historical launch coordination112a. An expired login stopped it before Claude started. Replacement B preserves the original clock and deducts all A charges and reservations. Before each Claude case, B checks login lifetime. The runner may wait for renewal while holding the lock. No prompt goes to the renewal client.

Status checks the recorded hashes and rebuilds missing reports when idle. Resume takes the saved command, limits, schedule and original clock from disk. Never delete a lock. A live PID prevents takeover. A dead PID leaves a separate lock record. A verified outcome and archive can rebuild a missing receipt without spending tokens. An interrupted call blocks further starts and reserves its allowance. Preserve the start, fragments and any surviving private logs. A retry needs separate authorisation and a distinct campaign. Keep every failed or incomplete result.

The [runtime notes](benchmark-readiness.md#reproduction-and-limits) cover Docker and restoring the WSL grader after a reboot. A fresh session can use status without adopting an open task. Follow the task board rules for adoption before editing.
