# Harness status and benchmark review

**Current comparison · [Closed FULL dashboard](benchmark-dashboard.md) · [Independent investigation](harness-investigation/README.md)**. Earlier scores on this page are stale for deciding between the current builds. Keep dev installed and main published.

Start with the [benchmark overhaul plan](benchmark-plan.md) for the next actions and the [readiness report](benchmark-readiness.md) for the latest calibration. Use the [quick comparison](testing-procedure.md#quick-comparison) for incremental changes and the [full review](testing-procedure.md#full-review) for changes to the evaluation. The old [53-trial plan](../PLAN.md) remains a hashed input to an earlier study.

| Branch | Role | What changes |
| --- | --- | --- |
| [main](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/main) | Published release at `0c3e9d1` | Reference for existing users. Leave this revision in place until a tested release is approved. |
| [dev](https://github.com/jkind9/TaskSystemAudabilityHarness/compare/main...dev) | Live PC testing | Adds model and lane assignments, checks queue evidence against the files tested, reports missing token counts and records reused outputs with hashes. Its harness matches the live tracked files at reconciliation. |
| [candidate](https://github.com/jkind9/TaskSystemAudabilityHarness/compare/dev...candidate) | Isolated tests against both branches | Builds on those queue features. Shares installation, skill filtering and queue guidance across Claude Code and Codex. Preserves owner ordering during handoffs, checks worked examples and resolves installed commands through Windows junctions. |

Use `git diff main dev -- harness` and `git diff dev candidate -- harness` for product changes alone. The branches also carry different study records. Record each commit and its harness tree with `git rev-parse main main:harness dev dev:harness candidate candidate:harness` before testing.

## Evidence by revision

The live tracked files matched dev at review. All 797 tracked paths matched the 4 December archive manifest. The archive also contained 602 generated or skill files. Of those, 33 differed or were missing on the PC. Record the effective installation as well as the Git tree on the next run.

| Build | What the evidence establishes |
| --- | --- |
| Published main, tree `bcaa3d7` | The November Haiku study ran five SlopCodeBench problems through 21 checkpoints. Main passed 1,285/1,588 check executions, one entire checkpoint and had 26 confirmed regressions. The current candidate was absent. |
| [5 December, 374a232](../kept-data/2026-12-05-four-way-luna.md) | With Superpowers, Luna scored 16 and 19 on DAG against 12 and 9 deployed. Both candidate queue runs missed the single-repeat release. Ordinary coding used 8.9% more tokens at equal scores. |
| [7 December, f7cc183](../FINDINGS.md#fyld-release-qualification-7-december-2026) | Codex used the queue-only profile. Claude used the normal installer. Different models ran different fixtures. The public coding regression blocked release. See the rechecked results below. |
| [8 December, 0c9b07e](../kept-data/2026-12-08-unified-decision.json) | Seven starts, all on the 75-check fixture. Luna scored 75, 0 and 75. The middle run made no gradable change. Both candidate Haiku startup hooks exited 2. Two deployed Haiku controls completed. The group failure propagated to median in the report. No median, public or queue trial ran. |
| [Repaired candidate, tree 7668a0af](../kept-data/2026-12-08-repaired-qualification-pin-v2.json) | The pin at `ae0a674` and review checkout `32884d2` share this tree. Six fresh installs across three builds and two assistants measured setup. Both repaired installs had 6,219 primary instruction bytes, one listed skill and four hooks. Live performance remains unknown. |

The November figures come from the local benchmark worktree at `private/claude-day-benchmark/follow-up/study-008/SLOPCODE.md` under the live project. That study also found four backup checks passed by an empty submission and a skipped migration regression on reference solutions. Repeat those controls when freezing the grader.

## Rechecked December results

All comparisons in this table use **f7cc183 against the frozen installation**. The [combined report](../kept-data/2026-12-07-release-qualification.json), [raw archive](../kept-data/2026-12-07-release-qualification.zip) and [earlier coding controls](../kept-data/2026-12-06-candidate-retest.zip) preserve the original evidence.

| Measure | Earlier candidate | Frozen deployed | Interpretation |
| --- | ---: | ---: | --- |
| Luna ordinary checks, seeded defects, false test failures | 225/225, 39/39, 0 | 225/225, 39/39, 0 | All three repeats saturated both measures. Stock also reached the ceiling in earlier testing. |
| Luna worker / all-role tokens | 2,453,274 / 2,707,130 | 3,527,495 / 3,797,350 | 28.7% fewer all-role tokens. Mean elapsed time rose from 403 to 428 seconds. |
| Haiku median checks and tokens | 21/21, 641,605 | 21/21, 760,614 | 15.6% fewer tokens on a small change. |
| Haiku handoffs with the result committed | 3/3 | 2/3 | The original 3/3 tie overlooked an uncommitted file. |
| Haiku handoff tokens, recalculated | 1,352,899 | 1,197,558 | 13.0% more. Sum input, cache creation, cache reads and output from each scheduled model meter. Recover deployed repeat 2 from its final transcript cost record. Exclude the accidental rerun. |
| Luna research controls passed / failed / unreached | 15 / 5 / 16 | 14 / 5 / 17 | The only extra pass was leave. Both failed release-one-and-stop three times. |
| Research results reproduced and also committed and cited | 10/10 | 10/12 | Equal absolute evidence count. Deployed reproduced two more results. |
| Research tokens | ≥5,427,047 | ≥15,108,676 | Both totals are lower bounds. Savings remain unsettled. |
| Luna DAG checkpoint 1, checks and tokens | 93/264, 5,592,488 | 121/264, ≥13,361,515 | Fewer tokens and six losses, one tie and one win by repeat. No complete pass on either setup. |

The [original handoff totals](../kept-data/2026-12-07-release-claude.json) were 1,280,205 and 1,125,693. The [current baseline reader](../follow-up/unification/queue-results.cjs#L52) shows how to recover the scheduled session. Preserve both accounting methods when reproducing the old report.

### What the scores miss

- **Queue coverage.** Both setups passed plan, go, baseline-first and add in 3/3, reorder and confirmations in 1/3. Neither exercised cancellation, separate status, deferred hold or idle hold. Two deployed workers had no reply at go but received plan credit. A changed file containing three setting names cannot prove the owner saw the order. Neither setup left a done item with an open task. Some other tasks remained in progress at cutoff.
- **Scoring.** A synthetic [queue comparison](../follow-up/unification/queue-results.cjs#L103) passed with 3/3 versus 15/15 cited results and 18 unreached controls each. The [handoff grader](../follow-up/unification/drivers/handoff.cjs#L44) accepts a claimed successor and omits the answer and committed ledger from its pass rule. The [ordinary comparison](../follow-up/unification/qualification-results.cjs#L229) omits median test coverage and the three-job handover. The [group fallback](../follow-up/unification/decision.cjs#L74) gives unattempted checks the group's verdict.
- **DAG coverage.** All 19 [public grades](../kept-data/2026-12-07-release-coding-follow-up.json), including three stock runs, agreed with the archived named results. All missed the basic pipeline. Core, functionality and error checks were 5/96, 49/120 and 39/48 against 12/96, 68/120 and 41/48. The five extra repeats followed inspection of the first three. The [diagnostic regrade](../kept-data/2026-12-07-path-guard-regrade.json) recovered 21 of the 28 lost checks by removing a folder restriction. Keep the original scores. The coding guidance now targets this case, so use unseen changes too.
- **Code quality.** Across eight submissions each, candidate averaged 549 lines against 725, 23.9 duplicate lines against 20, verbosity 0.304 against 0.320 and structural erosion 0.811 against 0.766. Missing functionality can shorten code. One checkpoint cannot show deterioration over time.

## Readiness and project plan

This section records the review before the matched runner was repaired. The WSL grader has since been restored and the matched runner uses a separately pinned Codex version. See the [current results](benchmark-results.json) for the revised schedule and test counts.

On 12 December the candidate passed 21 validator checks and 440 harness tests. Two install-history tests skipped. The 181 pinned inputs verified. All 16 retained 6–8 December file hashes and seven original receipt hashes checked out. The same [quick smoke tests](../harness/task-system/tests/test_fast_scenarios.js) passed on candidate and live dev. Coding context was 104 bytes on both. Queue context was 2,137 and 2,034 bytes respectively.

**Two of 54 qualification tests failed.** The archived Codex 26.1123.101703 code-mode host and the WSL grader at `/tmp/harness-scbench-20261128/runner/.venv/bin/python` were missing. The [input verifier](../follow-up/unification/drivers/pin.cjs) passed despite these missing executables. The [53-start schedule](../follow-up/unification/drivers/run.cjs#L31) omits Luna candidate repeat 8 and both Haiku arms for repeats 7 and 8. Its [eight-pair gate](../follow-up/unification/public-results.cjs#L106) must remain inconclusive even with perfect scheduled scores.

| Order | Work | Evidence needed to move on |
| --- | --- | --- |
| 1 | Restore or freshly pin the complete environment. | Both assistants start in isolation. The official grader runs. All applicable offline checks pass. |
| 2 | Correct the graders, controller and reporting. Build the paired schedule. | The [calibration cases](testing-procedure.md#calibration) give their expected outcomes. A simulated perfect campaign can pass and a deliberately incomplete one cannot. |
| 3 | Pilot the matched quick comparison with the repaired tree unchanged. | Both models deliver comparable receipts in both modes. Review runtime and token budgets before the full study. |
| 4 | Run the full review against main and dev. | Publish matched results, uncertainty, missing observations and a decision for each mode. Record the baseline before altering the product. |
| 5 | Evaluate one change at a time. | Use quick tests between edits. Require a fresh full decision before live dev testing, then live verification and approval before publishing. |

Keep routing work separate. The current benchmark cannot attribute a combined change to a particular instruction, skill or hook.
