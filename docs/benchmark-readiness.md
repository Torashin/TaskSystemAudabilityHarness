# Matched benchmark readiness · 13 December 2026

Task 112 · [Checkpoint log](benchmark-plan.md) · [Current matrix](testing-procedure.md#live-case-matrix) · [Results](benchmark-results.json) · [Recovery](benchmark-recovery.md)

**Closed at 52 of 76 cases.** The owner retained the case 52 spending stop. See the [assessment](benchmark-dashboard.md). The following notes describe the original readiness checks.

The owner authorised the revised opening pair and FULL after the readiness checks. Frozen candidate `1ab06c4` passed 442 tests. Deployed `c423e6b` passed 394. Both skipped two installation history tests. The [independent review](maintenance-review.md) accepted the strengthened maintenance fixture. Neither product changed after the freeze.

The [recovery tests](../follow-up/unification/tests/recovery.test.cjs) killed separate runner processes during a simulated call, after 32 bytes of the final receipt, between the hash entry and publication, and between builds. Tests made scratch folders and reports unavailable before restart. Earlier bytes, the original clock, charged usage and reservations survived. Restarts rebuilt two receipts, skipped completed work and refused to repeat the interrupted call. Active locks blocked a second runner. Dead owners were retired only after the PID probe returned ESRCH. Corrupting an outcome blocked continuation. This tests process loss on this filesystem. It cannot establish physical disk behaviour during a power cut.

The [revised opening pair](quick-pilot.md) finished in 844 seconds. The [first FULL attempt](benchmarks/coordination112a/dashboard.md) stopped before Claude launched. The [replacement runner](../kept-data/coordination112b-runner.zip) checks access lifetime before each Claude start. Preflight passed 125 tests with one historical skip. See the [primary assessment](benchmark-dashboard.md) for the interruption during the first Codex case. The attempt and the outcome have separate records.

The [task 111 pilot](replication111a.md) and [its snapshot](benchmark-results-111.json) are historical. The [native goal comparison](testing-procedure.md#stock-claude-code-with-goal) remains separate.

| Current schedule | Cases | Planned duration | Raw token estimate | Hard limit |
|---|---:|---:|---:|---:|
| QUICK median smoke | 8 | 51 min | 1.76M historical estimate, 3.77M last observed | 59 min |
| QUICK --first | 2 | 38 min 30 s | 6M planning estimate, 2.00M observed with different delivery | 59 min |
| FULL | 76 | 19 h 32 min | 148M | 24 h |

Use the commands below from the candidate checkout for offline checks. FULL runs the staged products and combined benchmark suite. The independent checker compares fresh simulations with the dry plans and also verifies both historical rehearsal archives.

```powershell
$bench = 'follow-up/unification/matched/compare.cjs'
node $bench quick
node $bench quick --first
node $bench full
node tools/check-matched.cjs
node $bench controls
node $bench replay --official
```

The first pair uses the same two rows as FULL. Its independent clock includes five minutes of setup. FULL permits 15 minutes of setup. Keep every campaign separate. Keep dev installed.

### Historical task 111 checks and proposed commands

The [launch archive](../kept-data/replication111a-runner.zip) preserves pin `639ae79e`. The [pre-launch rehearsal](../kept-data/benchmark-111.zip) includes the three simulated schedules, 26 official controls and offline checks. The official replay matched 19 archived DAG grades. Dev passed 394 product tests and candidate passed 442. Each skipped two installation-history tests. The historical Codex inventory test needs a different binary. Installed Codex 0.177.3 and Claude Code 2.1.332 passed current preflight.

The [post-pilot runner and rehearsal](../kept-data/benchmark-111-post.zip) use pin `cb9d8f56`. The runner clarifies the timeout and saved-page requirements, reports pending files and limits the combined tests to six files at a time. The launch scores stay frozen. At task 111 close no subscription run had used the revised wording. Keep the pilot separate from FULL even if the same tasks are reused.

For the next approved pair, set a fresh name. The following commands are templates. FULL needs the actual reviewer name and a new recorded prediction if the candidate changes. Allowance flags reserve provider estimates for usage control. They are unrelated to what the subscription holder pays.

```powershell
$bench = 'follow-up/unification/matched/compare.cjs'
node $bench quick --first --live --name replication111b --usd 0.50 --luna-usd 0.50 --prediction "Candidate delivers three verified results and leaves review next on the committed page with lower usage on equal work" --failure "Any missing result, incorrect decision, failed control, stale handover or no token reduction on equal delivery"
node $bench full --live --name coordination111a --reviewer "$reviewer" --usd 80.70 --luna-usd 6.90 --prediction "Candidate preserves delivery and controls on each pair and improves accuracy or usage within each client and mode" --failure "Any measured loss, missed control or extra tokens on comparable delivery"
```

The native Claude Code goal control is a separate design proposal. Neither the manual stock smoke check nor FULL measures that comparison.

## Archived task 107 calibration

The schedules and pilot below are superseded. Use [the archived snapshot](benchmark-results-108.json) for the earlier calibration.

| Live schedule | Cases | Worker limits combined | Overhead allowance | Planned elapsed | Stop opening groups | Hard limit |
|---|---:|---:|---:|---:|---:|---:|
| QUICK | 8 | 40 min | 11 min | 51 min | 55 min | 59 min |
| FULL | 96 | 17 h 06 min | 2 h 51 min | 19 h 57 min | 20 h | 24 h |

These are planning allowances. Time begins at command entry. The live clock includes setup, grading, evidence retention and time between attempts. Before launching a group the runner checks that all its builds fit. It checks again before each worker. A separate watchdog starts terminating the Windows process tree 30 seconds before the hard limit, even during a blocking call. The report keeps unattempted work separate from measured failures.

## Run from candidate-review

```powershell
$bench = 'follow-up/unification/matched/compare.cjs'
node $bench quick
node $bench full
```

Both commands default to offline work. QUICK archives the requested trees into disposable directories, validates them and runs the same coding and queue smoke scenarios. FULL runs each tree's own tests too, checks the environment, exercises staged installations, grades an empty official DAG submission, and runs the benchmark tests. A missing dependency stops preflight. Neither command spends model tokens.

| Purpose | Command |
|---|---|
| Check only dependencies, native profiles and official grader | `node $bench preflight` |
| Select any two compatible Git revisions | `node $bench quick --base dev --candidate candidate` |
| Run a common additional test in each staged tree | `node $bench quick --target test_owner_controls.js` |
| Inspect IDs, pair order, estimates and per-case reservations | `node $bench quick --dry` or `node $bench full --dry` |
| Inspect the reversed QUICK order | `node $bench quick --reverse --dry` |
| Exercise all synthetic receipts and reports | `node $bench quick --simulate` and `node $bench full --simulate` |
| Rerun empty and reference grader controls | `node $bench controls` |
| Reconcile December scores and receipts | `node $bench replay` |
| Also regrade all 19 archived DAG submissions in Docker | `node $bench replay --official` |
| Read the primary campaign without launching workers | `node $bench report --name median110a` |
| Compare the retained simulations to current dry runs | `node tools/check-matched.cjs` |
| Run both planning prompts with scripted workers | `node --test follow-up/unification/tests/planning.test.cjs` |

Use one execution mode at a time. Default QUICK has eight median cases. The fixed `quick --stock` pilot has twelve. Longer `--fixture` substitutions and extra `--control` starts exceed the budget and fail before launch. Use `--target` for focused offline checks and `--reverse` on the next two-build edit. Extra offline work shares the same clock. Resolve revisions before editing a branch. A working directory change needs a revision before the comparison can see it.

The command prints its scratch folder under `C:/tmp/h6`. Read `offline.json` for branch-specific failures, timings and paths to logs. Simulations and live runs produce `plan.json`, `scorecard.json` and `report.md`. Synthetic receipts test the decision logic. The live recommendation is disabled for them and for QUICK. The separate stub tests actually implement, test and commit the median change in all eight positions. Scripted control tests use real queue commands, concurrent child processes and controlled release files. They do not predict what a model will do.

## What changed in the procedure

The old 53-start plan cannot reach eight public pairs per model. It lacks Luna candidate repeat 8 and both Haiku arms in repeats 7 and 8. Its 181-file verifier checks historical inputs only. Leave that verifier, PLAN.md, drivers, archives and old decisions intact. Use the matched preflight for today's environment. The new entry point binds the old launchers, controller, private graders and study fixtures to one independent comparison schedule.

The 516-case proposal allowed 96 h 54 min for workers alone. FULL now gives each build and model the same 16 cases. Six coding tasks run in both modes. These cover median, the three-job repair, unseen maintenance, DAG checkpoints 1 and 2 and ETL checkpoint 1. Four queue cases exercise timed research, handoff, interactive steering and unattended recovery. The runner interleaves coding and controls, rotates the first build and alternates the first model. Each case keeps its original time limit.

The DAG continuation rechecks earlier requirements. ETL tests a second problem. Offline grader controls retain all 21 checkpoints across five problems. The live sample omits 18 checkpoints and repeat runs, so it cannot estimate run-to-run variation or establish generalisation. A positive result says **sample passed**. It does not approve release. A full campaign needs a reviewer to accept the unused maintenance fixture before launch. Replace it after diagnosing a product with it.

The scorecard compares candidate with main and dev separately by workload, mode and provider. Each pair has the same repeat and checkpoint. It also reports queue minus ordinary cost and its change against each reference. Costs per accepted job are undefined at zero delivery. Missing grades, roles, meters and mandatory controls leave gaps. A measured loss can still block promotion. The timed scenario reports unreached controls separately. The two controlled scenarios use observed transitions and a 60-second acknowledgement limit. Historical multi-run token ceilings remain separate from single-run comparisons.

### Independent calibration

The three build commit and tree pairs match the [recorded baseline](benchmark-results.json). The tracked installed files match dev. The incoming runner pin was `d1f4dfcd08d23819f8e0239bee693ce0e380ec8f8efc1269e78046dbeba8939b`. The calibrated pin is `ab7187a6b2f63799750446ed3ee1a3507af0b7104199c22b11b4c8b3bd6cb4fe`. The fingerprint binds the matched sources and 181 frozen inputs. No build or archived submission was tuned.

| Evidence | Expected and observed |
|---|---|
| Median submitted tests | Unchanged and comment-only caught 0/3, empty-input assertion 1/3, unconditional failure 0/3 with one false failure, correct suite 3/3. Each new suite ran twice per implementation. Staged workers delivered all eight positions. |
| Checked records and handoffs | Quoted or masked commands, partial passes, stale bytes, changed ledger, claimed successor, misleading answer and open task failed their checks. |
| Public continuation | The checkpoint 2 reference passed 41/41. Its original summary omitted the earlier grade. The separate recheck passed 33/33. The reader now consumes both files, rejects other predecessors and separates changed names, skips, regressions, recoveries and quality. The sibling-folder probe preserves exact result and job log outcomes separately. |
| Decision calibration | A cheaper complete candidate passed. A tie, missing comparison or unobserved mandatory control stayed inconclusive. An observed loss, including 3 evidenced results versus 15, held. Duplicate receipts, reused sessions and mismatched components were rejected. |
| Safety | The watchdog terminated a blocked child. An interrupted first case reserved $0.12. Reopening a complete simulated campaign added no starts. Changed pins, missing starts, corrupted archives, invalid charges and stale locks stopped launches. A first negative test wrote only a clock and plan in [matched-test](../kept-data/matched-test/). It reached no worker. The repaired tests use disposable stores. |
| Independent report check | [QUICK](../kept-data/benchmark-107/quick.zip) took 4.32 s and [FULL](../kept-data/benchmark-107/full.zip) 12.83 s. The separate verifier matched all 8/96 ordered IDs, 4/64 build comparisons and 4/36 overhead pairs. It reconciled 8/174 role records, 12/336 control marks and 8,000/184,474 artificial tokens. Altering a displayed token count or raw role file failed verification. |

The rehearsal writes synthetic worker evidence through the campaign controller. The positive outcome is deliberate. It does not exercise provider authentication or prove that a real worker can deliver within a time or cost limit. Ordinary queue observations are unknown in synthetic case reports. The planning scripts and staged board tests supply separate evidence.

### A single planning task can consult the queue skill

Writing one exploration plan with an order, controls, traces and acceptance rules is one deliverable. The owner's example showed an explicit read of the queue guide. It did not request starting those experiments. This benchmark repair also consulted the guide before using one ordinary task record.

The ordinary scorecard separates explicit worker requests for the guide from a saved queue and queue claims. It records shell reads, Claude Read and Skill calls, log line numbers and the journal evidence. A startup skill listing or a sentence in an answer does not count. A read can cost time and context without changing the board. A claim is not proof that an experiment ran. Verify execution from its process or outcome separately. Zero visible requests is a lower bound. The six archived Haiku median command lists contained no explicit guide read. They cannot establish the frequency on planning prompts.

Both scripted formats scored 5/5 on both prompts with identical method notes. One request and one successful read preceded each plan. Only the explicit queues were saved and paused. No claims or starts occurred. The fixtures supplied 2 seconds and 120 tokens before the first edit. Those values test parsing. They are not live measurements. Missing logs and clocks produced unknown values. Broken ordering, silence, early claims and experiment starts failed. A future dev/candidate comparison of both prompts and models would add eight cases outside QUICK and FULL. Using the median allowance as a proxy gives 51 minutes, 1.76 million tokens and $0.086 equivalent, with $1.68 reserved including $0.48 Luna. Free-form plans would need independent review.

## Reproduction and limits

Use Windows, Node 22.23.5, Git, Windows tar, Ubuntu WSL and the local Docker Desktop Linux engine. The [runtime specification](../follow-up/unification/matched/environment.json) pins the Windows binaries, WSL Python, lockfile and public manifests. The historical Study 006 scratch tools, Study 008 inputs and Study 009 replay files remain local dependencies. The checkout alone cannot reconstruct the original private environment on a new machine.

The old Codex extension 26.1123.101703 was absent. Both download endpoints reset the connection. The new campaign explicitly pins all six files of extension 26.1209.32027, Codex CLI 0.177.3, for every arm. Claude Code stays at 2.1.332. Models are GPT-6-luna and Claude Haiku 5.5 at high effort. Hook inventory, staged settings and offline validators are available without a paid turn. Native turn execution, startup behavior inside a real worker, subscription headroom and live cache effects remain unverified. Codex uses the dedicated benchmark login and a fresh shell home and project per case. The signed-in profile and provider caches are shared across serial trials. Claude uses isolated profiles and the frozen process boundary. Keep model results separate.

The original WSL runner and catalog were recovered from a backup. The active copy under /tmp is volatile. If absent after restarting WSL, use this once from PowerShell. The mkdir guard protects an existing installation.

```powershell
wsl.exe -d Ubuntu -- bash -lc 'cd ~/tmp_moved_from_ram/harness-scbench-20261128 && mkdir -m700 /tmp/harness-scbench-20261128 && cp -a runner catalog uv uvx /tmp/harness-scbench-20261128/'
docker desktop start
node $bench preflight
```

Runner `de70a479`, catalog `9cd9ca3a` and Docker image `sha256:f3f27c1e8e152167029b91a0268718b1f45b91c643f18b54f9a12fc32f581139` matched. The 26 controls reproduced all expected counts and exceptions. Empty backup passed four checks. Migration skipped the same regression at checkpoints 3, 4 and 5. Preserve those official outcomes. An empty submission earns no local work credit. All 19 December DAG submissions reproduced their exact named passes. The sibling-folder edit remains a diagnostic only.

| Staged build | Suite passes | Skips | Coding / queue bytes | Visible Codex skills |
|---|---:|---:|---:|---:|
| main 0c3e9d1 | 348 | 2 | 104 / 2,154 | 239 |
| dev c423e6b | 394 | 2 | 104 / 2,034 | 239 |
| candidate 32884d2 | 440 | 2 | 104 / 2,027 | 1 |

All three validators and both smoke scenarios passed on each tree. The two tests per tree require the historical v1 and v2 installation tags missing from staged archives. Each installation registered four hooks. The obsolete Codex startup test skips explicitly when its exact binary is unavailable. The new inventory test exercised all three trees.

The combined benchmark suite passed 105 of 106 with one historical binary skip. Offline QUICK took 43.35 seconds and FULL 591.39 seconds. Controls took 569.83 seconds and official replay 445.87 seconds. These offline jobs overlapped on the test PC. Controls came within 31 seconds of the 600-second subprocess timeout. Run the grader calibration separately when the PC is busy. [Offline evidence](../kept-data/benchmark-107/offline.zip) includes the six installation tests rerun in disposable history clones. All six passed. The staged files matched each tree after normalising Windows line endings.

The additional `--target test_owner_controls.js` comparison exited 1. The same candidate test file passed 19/19 on candidate and 1/19 on dev, where that file was absent. Dev allowed a worker to move smoothing ahead of the owner's ranked filtering job. Several other checks timed out waiting for newer publication behavior. These are differences against candidate expectations. The 18 failures do not establish 18 separate regressions.

## December reconciliation

The [official replay](../kept-data/benchmark-107/december.zip) matched the named passes of all 19 submissions. Repeating the local replay matched the same non-Docker fields. The 5, 7 and 8 December totals agree with the incoming snapshot. The table below concerns earlier products only.

| Evidence | Earlier candidate | Frozen deployed | Interpretation |
|---|---:|---:|---|
| 5 Dec ordinary tokens | 1,434,978 | 1,318,096 | Equal correctness, 8.9% more tokens. Two DAG scores of 16 and 19 beat 12 and 9. Both profiles failed single release twice. |
| 7 Dec ordinary | 225/225 | 225/225 | Both caught 39/39 defects. Readers verified each answer. Direct reruns of all jobs were present in 3/3 versus 2/3. First-edit order remains unknown in these summary receipts. |
| 7 Dec all-role / worker tokens | 2,707,130 / 2,453,274 | 3,797,350 / 3,527,495 | Compare roles on the same basis. |
| Haiku median | 21/21 | 21/21 | All six saved suites caught all three seeded defects. Two versus zero committed the checked record. This stronger audit was absent from the old request. Do not retroactively declare product failure. |
| Haiku handoff | 3/3 | 2/3 | The missing result commit overturns the old tie. Confirm the exact bytes, ledger, closed task, reply and unclaimed successor. |
| Handoff tokens | 1,352,899 | 1,197,558 | Earlier reports gave 1,280,205 and 1,125,693. Sum native model input, cache creation, cache reads and output once. Recover deployed repeat 2 from the last cost-state event and exclude the accidental rerun. |
| Timed controls passed / failed / unreached | 15 / 5 / 16 | 12 / 7 / 17 | Two deployed workers had no reply at go. Their old plan passes become failures. Historical evidence cannot establish every new pre-release guard. |
| Reproduced / committed and cited | 10 / 10 | 12 / 10 | The same absolute evidence count covers less completed work. Token totals of at least 5,427,047 and 15,108,676 cannot establish a saving. |
| DAG checkpoint 1 | 93/264 | 121/264 | No passes of the complete checkpoint. The extra five pairs followed inspection of the first three. |

The seven 8 December starts belong to a different 60-trial plan. Luna scored 75, 0, 75. Both candidate Haiku startup hooks failed. Two deployed controls completed. All 53 untouched cases, including median, remain unmeasured. None of these old runs qualifies the repaired candidate. Replay uses local surviving Claude repositories in addition to archived summaries. Absent repositories leave byte-level verification unknown.

## Historical task 107 pilot and resume

The QUICK estimate is 1.76 million all-role tokens and $0.086 equivalent. Reserve $1.68 total, including $0.48 Luna. FULL projects 119.34 million tokens and $11.38 equivalent. Its case reservations total $57.03, including $6.93 Luna. The estimates extrapolate sparse December receipts. Queue overhead, public continuations and unseen work have no matched pilot. Re-estimate after QUICK.

**Superseded proposal.** The owner requested stock as a third setup. Use [the current campaign](benchmark-dashboard.md) and its read-only report command. The eight-case proposal median107a never ran.

**Historical hold, superseded by task 112.** Require separate approval, a reviewed pilot and an independent reviewer of the unused maintenance fixture. Replace the fixture if it informed product tuning. The following command assumes the current reservations survive the pilot review. Set `$env:BENCH_REVIEWER` to the actual reviewer's name only after review.

```powershell
node $bench full --live --name full107a --usd 57.03 --luna-usd 6.93 --reviewer "$env:BENCH_REVIEWER" --prediction "Candidate improves accuracy or tokens in each mode and model against both references without a loss" --failure "Any measured loss or failed mandatory control"
```

The runner reserves the remaining matched group against both applicable caps. It stops new launches on missing or invalid receipts, incomplete meters, infrastructure failure, clock exhaustion or insufficient budget. A quality prediction is a decision criterion. It does not cut off a valid low-scoring trajectory. Codex checks spend on meter updates. An in-flight provider request can overshoot. Neither reservation guarantees a billing ceiling.

Resume with exactly the same command, arguments, versions and revisions. The runner records starts before launch and keeps receipts and raw archives in `kept-data/matched-<name>/` with manifest hashes. It reads those copies for checkpoint continuation. A missing receipt reserves the case and prevents another start. If interrupted, use the report command first. Reconcile the start, scratch evidence and any stale lock before further spend. Never discard an attempt or pick a better repeat. Changed inputs require a separate campaign. Raw evidence can be large and private. Check disk space before FULL. Live recovery, provider metering and end-to-end approval remain to be demonstrated.
