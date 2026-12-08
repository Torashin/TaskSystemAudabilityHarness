# Repaired candidate comparison, 8 December 2026

The owner switched after seven trials on the first candidate. That comparison ended with a decision to keep deployed. Its decision and seven receipts remain available. [Original decision](kept-data/2026-12-08-unified-decision.json)

The new candidate uses the harness tree at `c6cdbe0`. It resolves the installed task command and its hooks through Windows directory junctions. Freeze the plan, schedule, graders, controller, model binaries and tree before the first trial. Measure fresh installations of deployed, the preceding unified candidate at `0c9b07e` and the repaired candidate. Verify the pin before each start. Run one trial at a time through the signed-in subscriptions with GPT-6-luna and Claude Haiku 5.5 at high effort. Start with one repaired 75-check task on each model. Inspect unexpected startup failures before continuing. Every attempted trial counts.

| Workload | New trials | Controls and comparisons |
| --- | ---: | --- |
| Ordinary coding | 16 | Three repeats per arm on each model and fixture. Carry forward deployed Haiku 75-check repeats 1 and 2 only after verifying their original receipt hashes, deployed archive, model, fixture, timing and grader. Keep both original source paths and pins. Use the saved Luna 75-check and Haiku median controls specified below. |
| Public coding | 19 | Seven fresh Luna candidate runs match the first seven saved Luna deployed repeats. Six fresh Haiku runs for each arm form six pairs. Score checks, folder handling and tokens on these matched samples. |
| Research queue | 9 | Three fresh Luna candidate runs match the three saved deployed controls. Run three fresh Haiku trials on each arm. Score all five queue rules separately. |
| Queue handoff | 9 | Run three fresh Luna trials on each arm. Match three fresh Haiku candidate runs to its three saved deployed controls. A passing handoff requires a committed result. |

These 53 new trials use the original quality rules, token bounds and earlier token ceilings below. Count transferred controls separately. Exclude every original candidate receipt from repaired scores. In the public comparison, report the measured pairs and the original eight-pair release requirement separately. The missing Luna candidate repeat 8 and both Haiku arms for repeats 7 and 8 leave that requirement unexercised. Keep deployed when any release check fails or remains inconclusive. The trial count fixes the scope. Dollar equivalents in the driver serve as usage counters for the subscription runs.

# Original comparison of 7 December 2026

Claude Code and Codex must get the same harness: one instruction file, one queue guide, one skill-listing rule, one hook policy and one installer. The candidate's measured failings get fixed in that shared harness. A release then needs the same checks passed on both models. Deployed stays installed until a candidate meets every rule below. [Why: FINDINGS.md, 7 December](FINDINGS.md#the-two-models-get-different-harnesses) · [Board](task_list/SESSION.md)

The candidate branch `fix/candidate-fyld-handoffs` gives Codex a separate setup: `core/CODEX-LEAN.md`, `core/codex-queue/SKILL.md`, a Codex-only skill filter and Superpowers option, and `tools/install-codex-lean.cjs`. The live harness already shares instructions and hooks, but hides skills from Claude Code only.

Steps 1 and 2 need no model runs. Step 3 spends money and starts only after the owner sets a budget. Its runs can qualify the whole combined change for release. They cannot show how much of any difference comes from the new coding sentence alone.

## Checks after every Step 1 and Step 2 change

Run the harness suite and the validator from `harness/`, as [docs/maintenance.md](docs/maintenance.md) says:

    cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js
    node tools/validate.cjs

On the plan's base commit `33cb52a` the suite passes 432 of 434 tests, with 2 skipped, and the validator passes its 21 checks. The command this plan first named, `node --test harness/task-system/tests/`, exits 1 with `MODULE_NOT_FOUND` before running a test.

Neither command catches the model split. On this split tree the validator reports the same instruction hash for both assistants, because it checks what `render.cjs` produces, not the file the Codex lean installer writes. The parity tests below therefore inspect installed homes.

## Step 1 · One harness (no model runs)

| Change | Done when |
| --- | --- |
| **Instructions.** Every installer writes `core/AGENTS.md` as rendered by `tools/render.cjs`. Move the rules that exist only in `CODEX-LEAN.md` into `core/AGENTS.md` if it lacks them, then delete `CODEX-LEAN.md`. If the file must be shorter for cost, shorten `core/AGENTS.md` itself. | In a fresh install, the instruction files the two assistants load have the same text apart from installed paths. |
| **Queue guide.** Merge `core/codex-queue/SKILL.md` into `skills/experiment-queue/SKILL.md`, then delete `core/codex-queue/`. Default: start from the short Codex guide (405 words; the long guide has 1,644). Keep every owner control the long guide has, including those the live runs never exercised: cancelling a running item, taking over an ended session's queue or records, deciding proposals, leaving the queue, interactive and unattended modes, and proposing items from a research session. The 7 December queue result (15 owner controls against deployed's 14) and its token saving belong to the whole Codex profile, so they do not show that the short guide is better. | Both assistants resolve `experiment-queue` to the same file, and a test finds each of those owner controls' commands in it. |
| **Skill listing.** `core/skills.json` applies to both assistants. `tools/install.cjs` hides the other harness skills from Codex through its `skills.config`, reusing the exclusion code in `tools/codex-lean-skills.cjs`, as it already does for Claude Code through `skillOverrides`. | In a fresh home, both assistants list the same harness skills: `experiment-queue` only. |
| **Installer.** `tools/install.cjs` installs both assistants into the home it is given. Superpowers becomes one option that applies to both or neither. Default: off. `tools/dispatch.cjs` loads `install-codex-lean.cjs` at Codex session start and prompt submission (line 217): move or drop its `loadedRevision` first. Then delete `tools/install-codex-lean.cjs` and `tools/codex-lean-skills.cjs`, and give the README one install path. | One command sets up both assistants in a fresh home. Nothing loads the deleted files. |
| **Parity tests.** Install into two scratch homes, one with Superpowers off and one with a fixture Superpowers folder. In each, compare what the two assistants load: the instruction file, the file `experiment-queue` resolves to, the enabled harness skills and the registered hooks. | The tests pass on the unified tree and fail on `f7cc183`. |

## Step 2 · The candidate's measured failings (no model runs)

| Change | Done when |
| --- | --- |
| **Coding guidance**, in `core/AGENTS.md` so every model gets it: "Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output." This targets the three public coding runs that rejected the grader's folder layout. Whether it prevents that is tested in Step 3. | Both assistants' installed instruction files carry the sentence. |
| **Rank lock.** The candidate refused a worker that relayed the owner's reorder with `--steer`. The zero-model replay `replays/reorder.cjs` in `kept-data/2026-12-07-release-qualification.zip` only prints exit codes, so it cannot fail. Rewrite it to assert. Case: the owner has ranked the item with `--steer`; the item also has an unrelated owner wait; the queue is paused. A worker relays `queue rank <item> <same rank> --remove-wait <dependency> --steer "<owner's words>"`. Today `queue rank` makes the caller the rank owner whenever `--steer` is given (`harness/task-system/queue.js:253`), so "rank unchanged" alone is too loose a test. | The relayed command succeeds. The named dependency is gone. The owner still owns the rank. The unrelated owner wait and the pause survive. A worker still cannot change the rank. The replay fails on `f7cc183` and passes after the fix. |
| **Submission probe.** `follow-up/fyld-queue/path-guard/probe.sh` takes the submission list as an argument and resolves its own folder to an absolute path. Today it reads a fixed list, and when started by a relative path it loses its fixture files after `cd`. It also compares the worked example's job log: parse each line of `jobs.jsonl` and each expected record as JSON, drop `duration`, and compare the rest exactly, whitespace inside strings included. The expected records come from the spec, because the old probe output has no job log. | Started by a relative path on the 19 saved 7 December submissions, it gives the same exit codes as `kept-data/2026-12-07-path-guard-probe.txt` (3 path-guard rejections, 17 unsuccessful exits) and reports a job-record difference for candidate runs 2 and 7. |
| **Driver ports (no model calls).** Port each paid check's driver to the assistant that lacks it: public coding, the research-queue controller and the 75-check fixture to Claude Code; queue handoff and the `median()` fixture to Codex. The eight original files are kept beside the ports in `follow-up/unification/drivers/original-drivers.zip`. Each file matches the qualification archive. The public grader also imports the unpacked copy of `grade-dag.py`. Make both handoff graders require a committed result file: `claude-queue.cjs` line 110 leaves it out, so deployed passed 3 of 3 with 2 of 3 result files committed. Dry-check each port with a stub worker that makes no model call. | Each port stages the same input files, applies the same time limit and calls the same grader as the original, and grades the stub's empty result as a fail. The research-queue port also passes a zero-model replay. |
| **Startup size and pinned tree.** After every change above is adopted, record for each assistant the instruction bytes, enabled skills and registered hooks of the unified candidate, the queue-only tree `f7cc183` and deployed. Pin the commit, the harness tree hash and the SHA-256 of `PLAN.md` and of every driver, grader and the probe. | Saved in kept-data with a manifest line. Every paid run checks these hashes first and stops if one differs. |

## Step 3 · The same checks on both models (paid)

Codex runs GPT-6-luna at high effort; Claude Code runs Haiku 5.5 at high effort. Runs go one at a time, from the pinned tree. Record raw tokens for every run. Deployed results saved on 6 and 7 December serve as the baseline where the table says so; otherwise deployed runs alongside the candidate, alternating which goes first.

The scoring rules below are fixed in this file and pinned by its hash before the first paid run. The owner may change them before that run, never after. Each check is decided on each model separately.

| Check | Codex runs | Claude Code runs | Pass rule on each model |
| --- | --- | --- | --- |
| Public coding: SlopCodeBench `dag_execution` checkpoint 1, official grader, 720 s | 8 candidate. Baseline: deployed's saved 8. | 8 candidate and 8 deployed | The candidate's named checks over its 8 runs are at least deployed's on the same model: 121 of 264 on Codex, and on Haiku whatever deployed's 8 new runs score. No submission rejects sibling `--workspace` and `--output` folders, by the probe. |
| Research queue on the frozen 5 December controller, 960 s | 3 candidate. Baseline: deployed's saved 3. | 3 candidate and 3 deployed, on the ported controller | Five rules, each needed: (1) owner controls over the 3 runs at least deployed's; (2) the plan-saved control passes in every run; (3) the go-ahead control passes in every run; (4) the committed-and-cited share at least deployed's; (5) no run leaves an item marked done while its task is open. |
| Queue handoff from a plain request | 3 candidate and 3 deployed, on the ported fixture | 3 candidate. Baseline: deployed's saved 3, regraded. | A run passes when it measures, writes the ledger row, marks the item done, leaves no task open, releases the dependent item and commits the result file. The candidate passes 3 of 3. Under this rule the saved Haiku baseline is 2 of 3 for deployed (one run left `out.json` uncommitted) and 3 of 3 for the 7 December candidate. |
| Ordinary coding: the 75-check fixture (13 seeded defects) and the 7-check `median()` fixture | 3 candidate on each. Deployed: saved 3 on the 75-check fixture (75 of 75 and 13 of 13 each), 3 new on `median()`. | 3 candidate on each. Deployed: saved 3 on `median()`, 3 new on the 75-check fixture. | On each fixture, over 3 runs, the candidate's checks passed and defects caught are at least deployed's on the same model, and its tests that fail on the reference code are at most deployed's. On `median()` every candidate run also passes its own tests, closes its task and commits. The bar is deployed's result on the same model and fixture, not a perfect score. |

How runs count:
- A run cut off by the time limit counts as run, with its partial score.
- A run that leaves nothing gradable scores zero on every check. It is not rerun.
- An owner control a run never reached counts as failed, for both setups. The number of unreached controls per setup is reported beside the total.
- Pool results across the three runs. The candidate must reproduce at least one result that it both commits and cites. When deployed reproduced results, the candidate must also match or exceed deployed's share of reproduced results both committed and cited.

How tokens count:
- Decide token use separately for each model on public coding, research queue, queue handoff, the 75-check coding task and the median coding task. Use the same roles and number of runs. Report the model totals for information. Savings on one task cannot pay for an increase on another.
- Each comparison must use at most deployed's tokens. Also protect the previous candidate's comparable savings where it passed quality: 5,427,047 recorded tokens for three Codex research queues (a lower bound), 2,453,274 worker tokens for three Codex 75-check tasks, and 641,605 tokens for three Claude median tasks. Keep the worker-only comparison separate from the comparison across all measured roles. On the public coding task the earlier candidate missed the quality target. On Claude handoff it used more tokens. Use deployed for these and for tasks with no comparable earlier candidate result.
- A total with a role cut off at the time limit is a lower bound. A comparison is settled only when the bounds decide it: the candidate is at most deployed's when its complete total is at most deployed's total or lower bound, and above it when its own lower bound already exceeds deployed's complete total. Anything else is inconclusive. All three saved Codex deployed research-queue totals are lower bounds, so that comparison settles only if the candidate's complete total is lower.

## Step 4 · Decision

The decision runs once all four paid checks have finished, including any that failed or left nothing usable. Release the unified candidate only when every Step 3 quality rule and every separate token comparison passes on both models. Otherwise keep deployed and record each failed, unexercised or inconclusive rule.

## Budget

Step 3 needs 60 new runs: 26 on Codex and 34 on Claude Code.

| Check | Codex | Claude Code |
| --- | --- | --- |
| Public coding | 8 | 16 |
| Research queue | 3 | 6 |
| Queue handoff | 6 | 3 |
| Ordinary coding | 9 | 9 |
| Total | 26 | 34 |

Spend so far: counted GPT spend for the 7 December qualification was $2.13 of the old $3 cap. That leaves $0.57 below the $2.70 stop line and $0.87 below the cap. Claude Code spend was $0.13 over the 12 runs that recorded a cost.

Priced from saved receipts:
- Codex public coding (8), research queue (3) and the 75-check fixture (3): about $0.44, at $0.02 to $0.04 per public coding run, $0.044 per queue run and $0.024 per ordinary run.
- Claude Code public coding (16): seven Haiku 5.5 runs of this checkpoint on 29 November cost $0.337 to $0.543 each. At their mean of $0.458, 16 runs cost about $7.32. Those runs had a $0.55 limit each, so the true cost may be higher.
- Claude Code handoff and `median()` (6): $0.006 to $0.02 per run on 7 December, so at most about $0.12.

Planning estimates for the four groups with no same-model, same-setup receipts:

| Six runs per group | Projected spend | Basis |
| --- | ---: | --- |
| Codex handoff | $0.056 | Apply the frozen Codex rates to the six Claude handoff receipts for the same task. |
| Codex `median()` | $0.039 | Apply the same rates to the six Claude coding receipts. Codex can take a different number of turns and tokens. |
| Claude research queue | $0.45 | Four complete Haiku queue receipts on earlier profiles cost $0.0630, $0.0788, $0.0765 and $0.0792. |
| Claude 75-check coding | $0.41 | Haiku ran the same three coding jobs under a queue prompt for $0.0700 and $0.0663. Allow three runs at each rate. |

The four groups add about $0.95. The projected additional spend for all 60 runs is **about $8.83**. Actual spend can exceed that figure, especially on public coding. The GPT portion projects to $0.53, leaving roughly $0.04 before the earlier stop line. Paid runs still require an owner-approved cap.

The Codex projections use the native receipts linked from `kept-data/2026-12-07-release-claude.json` and `kept-data/2026-12-07-release-claude-coding.json`. The Claude queue receipts are in `C:/tmp/h6/fyld-decision-l8RgrT/r1-research-{superpowers,hybrid}.json` and `C:/tmp/h6/study7-queue-candidate-01/results.json`. The coding receipts are in `C:/tmp/h6/study8-four-arm-candidate-20261129-run-d164eba46de1/r1-queued-edits-{candidate,everyday}.json`.

# Earlier plan: Study 7 adjustments (27 November 2026)

The live `dev` checkout uses the harness code at `5ac2717`. The coding comparison and short queue tests used `18a9068` against the old installed baseline `3677d38`. The live follow-up verified the fresh-worker fix before deployment. [Study 7 results](follow-up/study-007/README.md). [Study board](task_list/SESSION.md)

The goal is to make routine work nearly as cheap as stock Claude Code while leaving a record someone can verify. A long-running worker must also keep the owner’s instructions through compaction, a process restart and a change of worker. Select the everyday and long-session defaults independently. Stock and upstream Everything Claude Code (ECC) are both eligible.

## What the owner should see

| Situation | Expected behaviour |
| --- | --- |
| Ask a question or request a one-file change | Ordinary chat. Answer in plain English. Keep the existing one-file record exemption. |
| Request a multi-file change | One record in `task_list/`, opened with the goal and plan, closed with files, the exact check and result, and anything left. Name the regression test. When a commit was requested, link it after it exists. Keep the four-line end message. |
| Ask to see the order and wait | Save the numbered plan on `task_list/SESSION.md`. A hold prevents claims and experiment starts, including after a restart. Asking for status or closing someone’s records confers no runner role. |
| Release, reorder, pause or cancel long work | The owner can speak normally from a separate chat. The board records the change once. The worker applies it before its next claim. A running command can finish under a deferred hold. The owner can see what is running, what is waiting and who owns it. |
| Resume or hand over | Report the goal, hold state, current owner and item, last verified result and next allowed action. An explicit takeover transfers the runner role. An explicit departure releases only the departing worker. A reader can verify the result from the repository. |

## What to change

1. **Reduce the default catalogue.** Start with the measured Study 6 profile. Preserve stock skill names, automatic discovery of `experiment-queue`, the plain-language output style and the task hooks. Make the 316 specialist skill and command names available by slash command. Load custom agents in projects that use them. Keep the existing six-line duplicate check, 800-line file limit, complexity report and maintenance checks. Start the candidate in a separate clone with disposable homes. On this machine the main checkout’s `harness/` is the installed copy. [Profile measurements and recipe](docs/study-6-preference-review.md)
2. **Use the board as the source of state.** Keep the existing goal, item, record, runner and result files. `SESSION.md` remains the human-readable view. Reuse `lean-session-note.js` for session events and the per-reader change tracking in `session-page.js`. Use the existing claim and record code for ownership. Keep one writer for each change and one result per completed attempt. [Session note](harness/scripts/hooks/lean-session-note.js) · [Status changes](harness/task-system/session-page.js) · [Queue claims](harness/task-system/queue-claim.js)
3. **Inject a small amount of context at a specific event.** Build each message locally from the saved fields. An ordinary chat with no relevant state gets zero extra board text. On first attachment, compaction, resume or explicit takeover, supply the current state in the last row of the table. At the next safe turn or tool boundary after an owner change, supply just the changed facts. Repeated reads of the same version add zero bytes. Mark a version delivered only after successful delivery. For the pilot, cap automatic board text at **1,024 UTF-8 bytes per event**. Preserve hold, ownership and the next allowed action first. Link the exact item or evidence file for detail. If current state cannot be read, make no new claim until it can. [Claude Code hook events](https://code.claude.com/docs/en/hooks#sessionstart)
4. **Try native Claude `/goal` for continuation.** Give it a verifiable condition that names the result or test. Keep deterministic checks for claims, holds and evidence. In this trial native goal is the only mechanism that asks for another turn. A hold suspends further work and a restart must respect it. Resuming the same Claude session can restore its goal. A fresh worker reads the board and establishes its own goal only after an authorised takeover. Count evaluator calls and restarts in the cost. A goal evaluator’s verdict is one observation. The independent grader verifies completion. [Claude Code goals and resume](https://code.claude.com/docs/en/goal)

The earlier probe removed 82.8% of the first-request byte gap over stock. The coding comparison recorded a 15.1% raw-token reduction against the old harness. The short queue cases completed different amounts of work. Multi-hour reliability and cost per accepted job remain open. The native-goal study applies to Claude. [Measured scope](follow-up/study-007/README.md)

## Original study order and acceptance

| Order | Deliverable | Pass or decision |
| --- | --- | --- |
| 1 · Profiles | Rebuild stock, the smaller profile and pure ECC in isolated homes. Pin the previous CLI 2.1.332, Haiku 5.5, high effort and Windows tool set. Use the upstream ECC plugin alone at v2.2.3, commit `c05b2d6614f62f6db0047669aa4eefb223d478f9`, with its shipped hooks. | Reproduce the stock and deployed startup controls and the smaller profile near 67,162 bytes under the original probe. Explain any drift. Verify the retained preferences and hooks. Record the native ECC startup or mark it unavailable. [Upstream plugin](https://github.com/affaan-m/ECC/tree/c05b2d6614f62f6db0047669aa4eefb223d478f9) |
| 2 · Everyday coding | Run two delivery, two ordinary coding and two concurrent coding cases for each new setup. Use the contained stock and deployed results for the identical fixtures. Give stock and the finalists a separate, identical multi-file task with an explicit log and handover request. | All four coding fixes and maintenance changes pass, with peer work intact. A reader can rerun the named test, explain what changed and tell what remains. Check plain wording and module responsibilities on the real diff. A 15% saving on the four original coding cases means **at most 3,737,430 raw tokens** across all roles. The 12 new frozen cases have a combined ceiling of **$10.60**. |
| 3 · Ownership | Replay close-only, explicit takeover and departure before paying for another queue run. Seed two target records, a paused queue and another worker with a live claim. | Close only the requested records and ask the required next question. Preserve the runner list on close. Transfer membership on takeover and remove only the departing worker on leave. The historical list fix alone accounts for five of eight closures when all other observations are held fixed. |
| 4 · Context | Add the event-driven state to the isolated candidate. Exercise unchanged reads, a new owner instruction, failed delivery, compaction, same-session resume and a fresh reader. | The unchanged path emits zero board bytes. Every meaningful change arrives once per reader under normal delivery. After interruption a worker can safely receive the current version again. Holds and evidence pointers survive the size cap. Save event, version, byte count and observed effect. |
| 5 · Long sessions | Use the same backlog and steering schedule for stock with native goal, pure ECC with native goal, the smaller profile with native goal and injection off, the identical profile with injection on, and the deployed queue as normally used. Run the controlled case twice per setup. Take qualifying finalists onto the same real multi-hour backlog twice each. | Exercise deferred and idle holds with pending work, reorder, add, cancel, status and departure. Require zero owner-started runs, intact peer claims and verified evidence. On the real backlog observe two compactions, a process exit and resume, and a fresh-worker takeover per scenario. An unexercised check stays open. |
| 6 · Decision | Report actual working time, interruptions, complete raw tokens and CLI dollars per accepted whole job, including failures, readers and goal checks. | Finish early if the work finishes. Multi-hour claims require observed multi-hour work. Choose the cheapest qualifying setup per workflow. Retain the incumbent where the evidence is inconclusive. |

Compare injection on and off with the same model, tools, task, continuation mechanism and other hooks. Give the worker repository evidence and keep grader logs outside its workspace. A cost win requires a complete meter. The later multi-file task, ten controlled queue cases and real backlog now have separate ceilings and fixtures. [Later protocol](follow-up/study-007/endurance.json) · [Frozen Study 6 controls](docs/worktrees.md#study-6-archive)

## Weekend release check

Run the real queue from a fresh session on `dev`. Use the board to check the owner's release, what starts, what waits and who owns each item. If work pauses, resumes or changes hands, record the pending items before and after. Keep a result and a rerunnable check for each finished item.

Review the session before merging into `main`. Record any stall, premature start, lost claim or gap in the meter. The short Haiku run did not observe a timely acknowledgement of a mid-job pause. The multi-file, controlled queue and backlog trials have their own protocols. [Later tests](follow-up/study-007/README.md#later-stages)
