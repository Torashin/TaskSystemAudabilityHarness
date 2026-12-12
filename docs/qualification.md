# Which harness should we use?

**12 December 2026 · Keep dev on the test PC. Keep main published.** The repaired candidate has no completed comparison against both branches. Model routing stays on hold.

| Branch | Role | What changes |
| --- | --- | --- |
| [main](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/main) | Published release at `0c3e9d1` | Reference for existing users. Leave this revision in place until a tested release is approved. |
| [dev](https://github.com/jkind9/TaskSystemAudabilityHarness/compare/main...dev) | Live PC testing | Adds model and lane assignments, checks queue evidence against the files tested, reports missing token counts and records reused outputs with hashes. Its harness matches the live tracked files at reconciliation. |
| [candidate](https://github.com/jkind9/TaskSystemAudabilityHarness/compare/dev...candidate) | Isolated tests against both branches | Builds on those queue features. Shares installation, skill filtering and queue guidance across Claude Code and Codex. Preserves owner ordering during handoffs, checks worked examples and resolves installed commands through Windows junctions. |

Use `git diff main dev -- harness` and `git diff dev candidate -- harness` for product changes alone. The branches also carry different study records. Record each commit and its harness tree with `git rev-parse main main:harness dev dev:harness candidate candidate:harness` before testing.

## Evidence by revision

The [7 December results](../FINDINGS.md#fyld-release-qualification-7-december-2026) compare **f7cc183** with a frozen 4 December installation. These are historical signals. Neither current baseline was independently scored in that study.

| Workload | Earlier candidate versus frozen installation | Interpretation |
| --- | --- | --- |
| Research queue | 15 vs 14 owner controls passed across three runs. Committed evidence for 10/10 vs 10/12 reproduced results. Recorded tokens 5.43M vs 15.11M. | Strongest signal. Cut-offs make token totals lower bounds. Some controls went untested. |
| Claude queue handoff | Both passed 3/3. Tokens 1,280,205 vs 1,125,693. | Same accuracy at about 14% more tokens. |
| Ordinary coding | Both passed all three Claude tasks. Both hit 75/75 checks and 13/13 defects in each Codex run. Claude tokens 641,605 vs 760,614. Codex worker tokens 2.45M vs 3.53M. | Lower measured usage at equal scores. Worker counts omit other roles. |
| SlopCodeBench DAG checkpoint 1 | Mean 11.6 vs 15.1 of 33 over eight runs each. Tokens 5.59M vs 13.36M. | Lower usage came with worse accuracy. This blocked release. |

The [next revision, 0c9b07e](../kept-data/2026-12-08-unified-decision.json), stopped after seven trials. Luna passed 150/225 ordinary checks. Both Haiku candidate starts failed. The [repair pin](../kept-data/2026-12-08-repaired-qualification-pin-v2.json) identifies the current harness tree `7668a0af`. Six installation measurements establish setup only. Do not transfer earlier candidate scores to this tree.

## How to run the comparison

1. **Check the environment.** Use separate clean checkouts and fresh homes. From each harness directory, use a clean shell with `ECC_TASK_FLOW` unset.

   ```sh
   node tools/validate.cjs
   node --test task-system/tests/*.js scripts/hooks/tests/*.js
   ```

   From the candidate repository root, run the qualification tests.

   ```sh
   node --test follow-up/unification/tests/*.cjs
   ```

   On 12 December the candidate validator passed 21 checks. Of 54 qualification tests, 52 passed. Two require the archived Codex 26.1123.101703 code-mode host and the WSL grader environment at `/tmp/harness-scbench-20261128/runner/.venv`. The [drivers](../follow-up/unification/drivers/materials.cjs) also use local archives. Restore and verify the pinned environment or freeze a fresh comparison for all three branches. Never silently substitute a newer binary.

2. **Freeze the comparison before spending tokens.** Keep the existing [53-trial plan](../PLAN.md) separate. It compares against an archived installation and leaves public pairs missing. For a three-branch decision, pin the fixtures, graders, controller, assistant versions, effort, time limits and budget. Use Luna and Haiku separately. Rotate branch order within each matched repeat. Run serially. Count startup failures and timeouts. Verify one ordinary run per model before continuing.
3. **Run the custom tests on each branch and model.** Run three repeats each of the 75-check repair, seven-check median task, research queue and plain-language handoff. Record hidden passes, seeded defects caught, false failures, commits and open tasks. For queues, record each owner request as passed, failed or unreached. Check wait-for-go, order changes, cancellation, result reproduction and committed evidence. A completed item with an open task fails.
4. **Run the public checks.** Use the [SlopCodeBench](https://www.scbench.ai/) official grader for eight matched repeats of `dag_execution` checkpoint 1 per branch and model. Record all 33 named checks and probe sibling workspace and output folders. For a separate queued test, submit the same work through the queue, then hand the saved solution to the next checkpoint. Freeze the checkpoint sequence and repeat count before launch. Grade each checkpoint with its official tests. Report queue control and handoff results separately as a local extension. The public coding score alone cannot establish queue reliability.
5. **Publish a scorecard.** Keep one row per branch, model, workload and repeat. Record tree, fixture, check counts, outcome, elapsed time, input, cache reads and writes, output, role coverage and evidence hash. Use the [existing role and workload rules](../PLAN.md). Count cached input only once. Report matched accuracy and token totals against each baseline separately. Keep failed trials in the totals. Mark missing usage inconclusive.

## Proposed three-branch promotion rule

Apply every existing quality rule and token ceiling. For the new three-branch comparison, require at least equal accuracy and no extra tokens in every matched model and workload against **each** baseline. Require a strict improvement in accuracy or tokens against each baseline in both ordinary coding and queue mode. A tie across a whole mode, missing pairs, an untested required control or incomplete usage keeps the decision open. A regression blocks promotion.

Only after that win should candidate enter live dev testing. Publish to main after live verification and approval. Keep configurable routing for Claude Code, Codex (Luna, Astra, Sol) and optional local Ollama models for a later iteration. No routing implementation or model availability is assumed.
