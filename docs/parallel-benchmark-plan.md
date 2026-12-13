# How many benchmark cases can run together?

Task 114 · 13 December 2026 · **Planned only** · [Main plan](benchmark-plan.md) · [Execution prompt](#execution-prompt)

Find the fastest tested setting that keeps results trustworthy. First measure a single problem with one, two and four simultaneous cases. The four-case test runs two Codex and two Claude instances. A case may itself have several workers on harder workloads.

Keep [coordination112b](benchmark-dashboard.md) closed at 52/76. Its 24 unattempted cases stay unattempted. Keep its primary dashboard, clocks, evidence and decision intact. Use a new calibration name, directory and report. Keep stock, Superpowers and Claude Code `/goal` separate. This plan authorises nothing by itself.

## 1. Inspect and freeze

Work in the isolated candidate checkout. Read the supplied AGENTS.md rules, [testing procedure](testing-procedure.md#common-controls), [recovery notes](benchmark-recovery.md) and tasks 111, 112 and 114. Check Git status, open records, local instructions and the latest plan before edits. Preserve unrelated work. Use a new task record and keep the main plan current.

Use deployed `c423e6b` and candidate `1ab06c4` from task 112 as the products. Verify full commits and harness trees against the retained plan. Pin the runner separately. A later commit to the candidate branch must not change the product under test. Never edit the installed harness. Record model, effort, binaries, runtime, grader, prompt, fixture, permissions, hooks, cache policy and role settings. If the pinned setup cannot be reproduced, report the difference before live use.

## 2. Reuse the runner and close the gaps

| Existing component | Change and evidence required |
|---|---|
| [Scheduler](../follow-up/unification/matched/parallel.cjs) and [CLI](../follow-up/unification/matched/compare.cjs) | Add an explicit calibration schedule to the normal dry, simulation and live paths. Current live parallelism depends on an amendment. Save the new schedule directly before launch. Keep serial defaults and old plans readable. |
| [Live runner](../follow-up/unification/matched/live.cjs) | Use the same isolated launch path at all three widths. The current tool key uses workload and provider. Give simultaneous same-model cases distinct writable tools, repos, homes, logs, ports, grader directories and process trees. Share only verified read-only inputs. Keep one coordinator responsible for locks, admission, receipts and reports. |
| [Memory controls](../follow-up/unification/matched/parallel.cjs) | Apply Codex `--disable memories --disable external_agent_memory_import` and Claude `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` to every launch, including serial controls, readers, peers and restarts. Verify effective settings on pinned clients and record redacted evidence for each role. Test for cross-case leakage with harmless markers. Preserve only required within-case history. Never copy personal memory or change global settings. |
| [Schedule estimates](../follow-up/unification/matched/matrix.cjs) and [deadlines](../follow-up/unification/matched/deadline.cjs) | Estimate elapsed time using the slowest worker per round plus setup, grading, storage and review. Sum reservations across all cases. Admit whole matched groups atomically. Include active and interrupted reservations. Keep per-case caps, original watchdog, one-minute margin, authentication and all usage stops. |
| [Audit](../tools/audit-matched.cjs) and [dashboard](../follow-up/unification/matched/dashboard.cjs) | The audit currently uses two windows. Verify every intended participant, common active time and peak simultaneous workers from native timestamps. Show intended and observed width, model counts, reasons for waits and each case state. Refresh after every receipt even while peers run. Keep calibration outside product rankings. |

Use existing [recovery tests](../follow-up/unification/tests/recovery.test.cjs) and [parallel tests](../follow-up/unification/tests/parallel.test.cjs). Add tests for each new branch. Avoid a second scheduler or persistence format.

## 3. One-problem calibration

Use the ordinary median repair fixture from QUICK. Both products get the same seven checks. Run GPT-6-luna and Claude Haiku 5.5 at high effort. Each stage has the same four model/build combinations, fresh sessions and its own repeat number. Each table row is a separate stage. Within a stage, finish and verify a round before starting the next.

| Stage | Launch order | Rounds | Cases |
|---|---|---:|---:|
| Serial reference | Codex deployed, Claude candidate, Codex candidate, Claude deployed, each alone | 4 | 4 |
| One per model | Codex candidate with Claude deployed, then Codex deployed with Claude candidate | 2 | 4 |
| Two per model | Both builds of both models together | 1 | 4 |

Use stable IDs containing fixture, stage or repeat, model, mode and build. Pair results within a stage and model only. Save the 12 ordered IDs, round membership, admission rules, hypotheses and stop conditions before the first call. Do not treat planned repeats as retries. Keep the separate historical QUICK and FULL schedules unchanged.

**Proposed live ceiling for the prompt below.** Allow 300 seconds per case, USD 0.12 per Codex case and USD 0.30 per Claude case. Reserve at most USD 2.52 total including USD 0.72 for Codex. Six cases per model give a planning estimate of 2.64 million tokens. This estimate cannot predict subscription quota. Do not import earlier campaign exceptions.

The planned duration is 49 minutes from 300 seconds setup, seven rounds of 300 seconds and 12 overhead allowances of 45 seconds. Use the spare six minutes before the 55-minute admission cutoff for evidence review and delays. Hard stop at 59 minutes from live command entry, including pauses. The existing serial estimator gives 74 minutes. Verify both calculations offline. Never change a deadline to make a stage fit.

## 4. Decide whether another round fits

Measure host CPU, available and committed RAM, free disk, worker process trees and grader load before and during runs. Include WSL, containers and child roles. Record sampling times and peaks. Use the serial stage to estimate per-client needs, then revise estimates upwards from observed peaks. Check actual simultaneous demand again after the two-case stage.

For calibration, sample every five seconds. As proposed starting margins, leave 20% CPU capacity over the preceding 30 seconds, at least 2 GiB available RAM and 2 GiB free disk **after** projected demand. Count private tool copies and all remaining archives. Record how demand was calculated. Use offline stress measurements for the first estimate. Respect stricter existing limits. If telemetry is missing or a round cannot fit, wait within the original clock or mark the stage untested. Never silently reduce its width or delete evidence.

CPU and RAM guide scheduling. Provider throttling, subscription limits, shared login state, disk pressure and grader contention can still invalidate a comparison. On a safety stop, admit no further work. Collect evidence from active peers within their existing limits. Terminate only affected process trees when required. Preserve every attempt. A charge over the allowance, missing meter, unverified isolation or clock breach ends live calibration.

## 5. Prove recovery before spending tokens

1. Dry-run the new schedule. Verify 12 unique IDs, seven rounds, identical fixtures, limits and both frozen products. Check serial QUICK and FULL still have 8 and 76 cases. Simulate the full 76-case dependency graph with concurrent cases, including blocked predecessors. No later checkpoint may consume another build's history.
2. Run isolated native startup checks without model calls. Prove each profile disables memory and each active case owns its writable paths. Test concurrent authentication, rejected configuration, insufficient headroom, rate limits, overages, worker failure and out-of-order completion. A failure must block further admission.
3. Kill the simulated controller with four calls active, during receipt persistence, after one peer seals and between rounds. Remove access to disposable workspaces. Restart from disk. Verify dead-owner checks, live-lock exclusion, original clock and reservations, hash checks, preserved fragments, no duplicate calls and independent completion of surviving evidence. Deliberately corrupt a disposable copy and require a stop.
4. Verify every start is durable before launch. Rebuild reports from append-only records and reconcile with the archives. Test the four-way audit with only two or three overlapping workers and require it to reject the claim. Verify the viewer shows multiple active cases and excludes calibration from the closed product scores.
5. Run the regression suites, including safety, deadlines, recovery, parallelism, audit, comparison, reports and viewer browser checks. Record commands, results and dry-run schedule. Document exact live, status, audit and single resume commands for the **new** name. Review changes, commit and push only scoped code and documentation to `origin/candidate` before live use. Verify the remote commit and frozen trees. Keep private files local.

## 6. Run and assess

Only a subsequent instruction authorising a live calibration permits this step. Run the serial stage first. Review archived evidence after each stage and before increasing concurrency. Record the review against the receipt hashes. Do not start another round while evidence is incomplete. Resume only unseen calls under the same plan and clock. Never repeat a failed case to improve the result.

- Require distinct sessions, verified memory controls, complete usage, correct attribution and no leaks or throttling. Verify overlap with the common interval from the latest worker start to the earliest worker end. Require positive overlap across all intended workers in each parallel round. Exclude setup and grader-only overlap.
- Report wall time for the same four cases from staging through the final receipt. Show serial time divided by parallel time, accepted jobs per hour, worker and grading time, peak resources, errors, correctness, auditability and usage by model and build. Separate uncached input, cache reads, cache writes, output and total. Keep setup and review time visible in the campaign clock.
- Compare speed and token efficiency only on equal accepted work with complete evidence. Report failures even if they are faster. A normal grading failure is a result. A stage with reduced acceptance cannot qualify for rollout. A single observation per combination cannot establish repeatability. Flag cache warming and stage order.
- Recommend the fastest verified width with equal delivery, no evidence loss and a measured time benefit over the next lower qualifying width. If uncertain, retain the lower width. If none qualifies, keep serial execution. Close the pilot and report remaining uncertainty. **Stop before FULL.**

## 7. Later FULL integration

After separate approval, rehearse one harder two-site problem at the selected width. Check genuine peer overlap, dependency order, committed board, independent reader, stop compliance and peak process count. Use that evidence to cap coordination workloads separately from ordinary coding.

For a fresh FULL, freeze a new name and the same 76 logical cases selected in task 111. Preserve model and build balance, checkpoint order, assessment rules and the 20-hour target with a 24-hour absolute limit. Predeclare resource-based admission and record actual round membership. Compare runs under like concurrency. Continue updating the dashboard and recovery document after each case. Keep the 52-case assessment as a separate historical result if the new FULL becomes primary.

## Execution prompt

Copy the following into a new session in the candidate checkout. Sending it authorises the bounded pilot, including the scoped Git push.

```text
Execute docs/parallel-benchmark-plan.md through section 6 autonomously. Read the main benchmark plan, repository rules, recovery notes and latest task records first. Keep coordination112b permanently closed. Preserve existing work and both frozen harnesses.

Implement and test the parallel runner, isolation, memory controls, resource checks, evidence audit and viewer changes. Prove restart safety with simulated workers. Commit and push reviewed code and documentation only to origin/candidate before live use. Keep raw evidence private.

Once all offline gates pass, I authorise one new median calibration only. Run the serial, one-per-model and two-per-model stages in order. Review the evidence before increasing concurrency. Use at most 12 live cases, USD 2.52 total including USD 0.72 for Codex, the plan's per-case limits and a 59-minute hard stop. Preserve every safety stop. No retries, exceptions or additional live campaigns.

Update the plan, task record, dashboard and recovery instructions. Reconcile archived evidence independently. Report speed, accepted work, token use, resource peaks and the safest useful concurrency by workload. Stop after the calibration assessment or a genuine safety block. Do not start FULL, stock, Superpowers or /goal. Do not deploy, promote or change the installed harness.
```
