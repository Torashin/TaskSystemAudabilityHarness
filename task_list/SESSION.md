# Queue session

<!-- task.js plan: start -->
## Project goal

One harness for every model: Claude Code and Codex get the same instructions, queue guide, skills, hooks and installer, and the candidate's measured failings are fixed in it. Owner request, 7 December 2026.

## Session target

Run the 60 frozen comparisons one at a time on subscription sign-in. Use GPT-6-luna and Claude Haiku 5.5 at high effort, record raw tokens and quality, and decide whether to keep deployed.

## Done looks like

Release only when quality passes and tokens stay within the agreed ceiling separately for each model and check. Use the previous candidate ceiling on comparable successful trials where it saved tokens, otherwise use deployed. Require at least one committed and cited research result. Inconclusive keeps deployed.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 0 waiting, 15 done. So far: 15 items, 971 min, token usage unmeasured.

## Latest changes

- Amended PLAN.md after the second review and replaced the 14 u- items with 15 u2- items: documented test command, installed-home parity, asserting reorder replay, absolute-path probe, driver ports, pinned tree, fixed scoring rules, commit rule for handoff, decision that runs after a failed check
- Rank u2-ordinary at 11 and remove wait owner: budget cap for the Step 3 paid runs
- Rank u2-public at 12 and remove wait owner: budget cap for the Step 3 paid runs
- Rank u2-queue at 13 and remove wait owner: budget cap for the Step 3 paid runs
- Rank u2-handoff at 14 and remove wait owner: budget cap for the Step 3 paid runs

## Now

- nothing running

## Done, newest first

- **u2-decision Release decision for the unified candidate**: measured (2026-12-08 09:02, task 100, 0 min). Keep deployed. The original candidate failed ordinary coding. The remaining trials moved to the repaired comparison. Results: kept-data/2026-12-08-unified-decision.json.
- **u2-handoff Queue handoff from a plain request on both models**: inconclusive (2026-12-08 09:01, task 99, 53 min). The owner switched candidates before any handoff trials started.
- **u2-queue Research-queue owner controls on both models**: inconclusive (2026-12-08 09:01, task 98, 54 min). The owner switched candidates before any queue trials started.
- **u2-public Public coding on both models, 8 runs each**: inconclusive (2026-12-08 09:01, task 97, 55 min). The owner switched candidates before any public trials started.
- **u2-ordinary Ordinary coding on both models, both fixtures**: failed (2026-12-08 09:01, task 96, 690 min). Luna passed 150 of 225 checks. Two Haiku candidate workers failed at startup. Two deployed Haiku controls finished. The owner redirected the remaining trials. Results: kept-data/unified-0c9b07ef38d8-receipts/ordinary75-codex-candidate-2.receipt.json.
- **u2-pin Startup size per assistant, and pin the tree for the paid runs**: measured (2026-12-07 16:21, task 95, 4 min). Frozen harness eb16cf0 at 0c9b07e. Six fresh installs measured. Both candidate assistants load 6219 primary instruction bytes, one harness skill and four registered hooks. Paid runs check 168 input hashes. Results: kept-data/2026-12-07-unified-qualification-pin.json.
- **u2-ports Port every paid check to both assistants and dry-check the ports**: adopted (2026-12-07 16:16, task 94, 34 min). Five workloads use frozen inputs and graders. Empty and interrupted stand-in runs grade correctly, and paid entry checks the owner, budget and hashes. Results: task_list/checks/94.json.
- **u2-parity Parity tests on installed homes that fail if the models' harnesses split again**: adopted (2026-12-07 15:48, task 93, 6 min). Fresh unified installs passed in both modes. The same comparison failed on f7cc183 with Superpowers on and off because the two assistants loaded different instructions and different queue guides. Results: task_list/checks/93.json.
- **u2-installer One installer for both assistants**: adopted (2026-12-07 15:41, task 92, 13 min). Results: task_list/checks/92.json.
- **u2-probe Submission probe: explicit list, absolute paths, parsed job records**: adopted (2026-12-07 15:28, task 87, 15 min, finish refused 1 time). The probe isolates each submission from its input list. All 38 observed grades matched the saved replay. The worked example found 3 path rejections, 17 unsuccessful exits and job-log differences in candidate runs 2 and 7. Results: kept-data/2026-12-07-path-guard-jobs-probe.txt.
- **u2-queue-guide One queue guide for both assistants, keeping every owner control**: adopted (2026-12-07 15:28, task 89, 10 min). Results: task_list/checks/89.json.
- **u2-guidance Shared coding rule: preserve allowed inputs and run the worked example**: adopted (2026-12-07 15:28, task 90, 2 min). Results: task_list/checks/90.json.
- **u2-skills One skill-listing rule: hide the same skills from Codex as from Claude Code**: adopted (2026-12-07 15:26, task 88, 13 min). Results: task_list/checks/88.json.
- **u2-instructions One instruction file for Claude Code and Codex**: adopted (2026-12-07 15:24, task 85, 11 min). Results: task_list/checks/85.json.
- **u2-steer Let a worker relay the owner's reorder without taking the rank from the owner**: adopted (2026-12-07 15:24, task 86, 11 min). The worker removed the named dependency at the existing rank. The owner kept the rank and pause. The replay failed on f7cc183 and passed with the fix. Results: task_list/checks/86.json.

## Next

- nothing ready

## Waiting on you

- nothing

## Waiting on other items

- nothing

## History

31 archived items. 15 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Repaired candidate

The separate candidate at c6cdbe0 contains both startup repairs. Its Claude session-start and prompt hooks now pass under the same Windows permissions used to reproduce the failure. Its installed task command also opens and finishes a verified task for each assistant. The full short-path harness suite passed 440 tests with two skipped and the validator passed 21 checks. The subscription campaign measures the original pinned tree. Its results cannot establish token use or quality for the repaired tree.

### Haiku candidate startup

The first Haiku 75-check candidate recorded no edits or worker model turns. The native log reports that SessionStart and UserPromptSubmit tried to inspect the root of the C drive and Windows denied access. The reader ran. Receipt 6fbb7e90ae1879a3e6a245026c59c658c07e729d4c02974b52c95a0a9838e051 was reviewed and counted once. Deployed completed the same task. Both failing hooks have been reproduced offline under the same guard.

### Luna 75-check coding results

Three completed trials scored 75, 0 and 75 checks. They caught 26 of 39 seeded defects and had no tests fail on the reference implementation. Worker tokens totalled 2,298,437 and all roles used 2,626,050. The earlier candidate used 2,453,274 worker tokens and the deployed harness passed all 225 checks. The frozen candidate fails this quality rule. The isolated repair on fix/unified-installed-cli at 1a14a2f lets both installed commands open and finish a task with junction paths preserved. Its short-path suite passed 440 tests with two skipped and the validator passed 21 checks. Live comparisons continue on the original pin.

### Luna installed task command

Luna ordinary coding trial 2 finished with 0 of 75 checks and zero edits. Its worker reported a missing .claude/checks/run.cjs. Replaying the installed task command in a fresh scratch Git folder passed with normal Node and failed with the same missing file when Node preserved the installed junction path. Trial 1 passed 75 of 75 with 13 of 13 defects. A separate local candidate branch tests the repair; all 60 scheduled trials still use the frozen tree.

### Subscription runs

Owner approved sending the staged harness instructions, fixture code, prompts and grading outputs to OpenAI through ChatGPT for Luna and to Anthropic through Claude Team for Haiku. The first Luna ordinary coding trial started after its pin check.

### Qualification baselines

Verified saved results before live testing. Luna ordinary coding: deployed passed 225/225, caught 39/39 seeded defects, and had zero tests fail on the reference code. It used 3,527,495 worker tokens and 3,797,350 across all roles. The earlier passing candidate used 2,453,274 worker tokens. Haiku median: deployed and earlier candidate both passed 21/21, closed and committed every run, and used 760,614 and 641,605 tokens respectively. Luna public coding: deployed scored 121/264 over eight runs and recorded at least 13,361,515 tokens. Luna research queue: deployed passed 14 of 36 owner controls, with 17 unreached, and committed and cited 10 of 12 reproduced results. All three meters were cut off, recording at least 15,108,676 tokens in total. Haiku handoff: two of three scheduled deployed runs committed their result and passed the stricter rule. No new trial has run.

