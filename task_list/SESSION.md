# Queue session

<!-- task.js plan: start -->
## Project goal

One harness for every model: Claude Code and Codex get the same instructions, queue guide, skills, hooks and installer, and the candidate's measured failings are fixed in it. Owner request, 7 December 2026.

## Session target

Steps 1 and 2 of PLAN.md as amended after the second review, which need no model runs, then Step 3's same checks on Haiku 5.5 and GPT-6-luna once the owner sets a budget.

## Done looks like

Release only when quality passes and tokens stay within the agreed ceiling separately for each model and check. Use the previous candidate ceiling on comparable successful trials where it saved tokens, otherwise use deployed. Require at least one committed and cited research result. Inconclusive keeps deployed.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 5 waiting, 10 done. So far: 10 items, 119 min, token usage unmeasured.

## Latest changes

- Amended PLAN.md after the second review and replaced the 14 u- items with 15 u2- items: documented test command, installed-home parity, asserting reorder replay, absolute-path probe, driver ports, pinned tree, fixed scoring rules, commit rule for handoff, decision that runs after a failed check

## Now

- nothing running

## Done, newest first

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

- u2-ordinary Ordinary coding on both models, both fixtures: budget cap for the Step 3 paid runs
- u2-public Public coding on both models, 8 runs each: budget cap for the Step 3 paid runs
- u2-queue Research-queue owner controls on both models: budget cap for the Step 3 paid runs
- u2-handoff Queue handoff from a plain request on both models: budget cap for the Step 3 paid runs

## Waiting on other items

- u2-decision Release decision for the unified candidate: waits on u2-ordinary, u2-public, u2-queue, u2-handoff

## History

31 archived items. 15 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).
