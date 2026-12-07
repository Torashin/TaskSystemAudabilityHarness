# One harness for every model (plan of 7 December 2026)

Claude Code and Codex must get the same harness: one instruction file, one queue guide, one skill-listing rule, one hook policy and one installer. The candidate's measured failings get fixed in that shared harness. A release then needs the same checks passed on both models. Deployed stays installed until a candidate meets every rule below. [Why: FINDINGS.md, 7 December](FINDINGS.md#the-two-models-get-different-harnesses) · [Board](task_list/SESSION.md)

The candidate branch `fix/candidate-fyld-handoffs` gives Codex a separate setup: `core/CODEX-LEAN.md`, `core/codex-queue/SKILL.md`, a Codex-only skill filter and Superpowers option, and `tools/install-codex-lean.cjs`. The live harness already shares instructions and hooks, but hides skills from Claude Code only.

## Step 1 · One harness (no model runs)

Run the full suite after each change: `node --test harness/task-system/tests/`.

| Change | Done when |
| --- | --- |
| **Instructions.** Every installer renders `core/AGENTS.md` through `tools/render.cjs`. Move the rules that exist only in `CODEX-LEAN.md` into `core/AGENTS.md` if it lacks them, then delete `CODEX-LEAN.md`. If the file must be shorter for cost, shorten `core/AGENTS.md` itself. | A fresh install gives Claude Code and Codex the same instruction text apart from installed paths. |
| **Queue guide.** Merge `core/codex-queue/SKILL.md` and `skills/experiment-queue/SKILL.md` into the latter, then delete `core/codex-queue/`. Default: build on the short Codex guide, which passed one more owner control than the long guide on Codex with about a third of the tokens. | Both assistants resolve `experiment-queue` to the same file. |
| **Skill listing.** `core/skills.json` applies to both assistants. `tools/install.cjs` hides the other harness skills from Codex through its `skills.config`, reusing the exclusion code in `tools/codex-lean-skills.cjs`, as it already does for Claude Code through `skillOverrides`. | In a fresh home, both assistants list the same harness skills: `experiment-queue` only. |
| **Installer.** `tools/install.cjs` installs both assistants into the home it is given. Superpowers becomes one option that applies to both or neither. Default: off. Delete `tools/install-codex-lean.cjs` and update the README. | One command sets up both assistants in a fresh home. |
| **Parity tests.** Add to `test_harness_invariants.js`: identical rendered instructions, identical listed harness skills, and no installer reading an instruction file other than `core/AGENTS.md`. | The tests pass on the unified tree and fail on `f7cc183`. |

## Step 2 · The candidate's measured failings (no model runs)

| Change | Done when |
| --- | --- |
| **Coding guidance**, in `core/AGENTS.md` so every model gets it: "Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output." This targets the three public coding runs that rejected the grader's folder layout. Whether it prevents that is tested in Step 3. | Rendered identically for both assistants; the suite passes. |
| **Rank lock.** Let a worker's `--steer` reorder that relays the owner's words through when the rank does not change. | The zero-model replay `replays/reorder.cjs` in `kept-data/2026-12-07-release-qualification.zip` passes, and the suite passes. |
| **Submission probe.** `follow-up/fyld-queue/path-guard/probe.sh` also compares the worked example's `jobs.jsonl` with the spec's expected lines, ignoring `duration`, besides exit status and `results.txt`. | On the 19 saved 7 December submissions it reports 3 path-guard rejections, 17 unsuccessful exits, and a job-log difference for candidate runs 2 and 7, matching `kept-data/2026-12-07-path-guard-probe.txt`. |
| **Startup size.** For each assistant, record instruction bytes and listed skills for the unified candidate, the queue-only tree `f7cc183` and deployed. | Saved in kept-data with a manifest line. |

## Step 3 · The same checks on both models (paid)

Codex runs GPT-6-luna at high effort; Claude Code runs Haiku 5.5 at high effort. Runs go one at a time. Record raw tokens for every run. Deployed results already saved on 7 December serve as the baseline where the table says so; otherwise deployed runs alongside the candidate, alternating which goes first.

| Check | Codex | Claude Code | Pass rule on each model |
| --- | --- | --- | --- |
| Public coding, SlopCodeBench `dag_execution` checkpoint 1, 8 runs | Candidate against deployed's saved eight (121 of 264 checks) | Candidate and deployed, 8 each | Candidate total at least deployed's. No submission rejects sibling `--workspace` and `--output` folders, by the Step 2 probe. |
| Research queue on the frozen 5 December controller, 3 runs | Candidate against deployed's saved three | Port the controller to Claude Code workers and check it with a zero-model replay, then candidate and deployed, 3 each | Owner controls at least deployed's total. Plan saved and go-ahead pass in every run. Reproduced results committed and cited at least deployed's share. No item marked done with its task open. |
| Queue handoff from a plain request, 3 runs | Port the fixture to Codex, then candidate and deployed, 3 each | Candidate against deployed's saved three (3 of 3) | 3 of 3, no open task. |
| Ordinary coding, 3 runs per fixture | Both fixtures: the 75-check Codex fixture and the 7-check `median()` fixture | Both fixtures | Every run passes where deployed's did: 75 of 75 checks and 13 of 13 defects; 7 of 7 checks, own tests pass, task closed, code committed. Deployed runs for any model and fixture pair it has no result for. |

Fix these rules on the board before the first paid run. A run cut off by the time limit counts as run, with its partial score.

## Step 4 · Decision

Release the unified candidate as the shared harness when every Step 3 rule holds on both models and its raw tokens over all Step 3 runs are at most deployed's for the same checks. Otherwise keep deployed and record which rule failed. An unexercised or inconclusive check keeps deployed.

## Budget

At 7 December rates the Codex public coding, research queue and ordinary coding runs cost about $0.44: $0.02 to $0.04 per public coding run, $0.044 per queue run and $0.024 per ordinary run. Not yet priced: the Codex handoff and `median()` fixture runs and the whole Claude Code half. Haiku runs on the short 7 December checks cost $0.006 to $0.02 each. Of the old $3 cap, $0.57 is left. The owner sets the cap before Step 3.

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
