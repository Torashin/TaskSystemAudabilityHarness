# Queue session

<!-- task.js plan: start -->
## Project goal

Release the repaired candidate f010290 as the shared harness, if it is no worse than deployed 19a7656 on queues, coding and Claude Code. Owner request, 6 December 2026.

## Session target

Run the three trials the 6 December review left open: a model-driven research queue, a Claude Code queue run and the harder public coding task.

## Done looks like

Each trial has a committed result, and the release rule on rq-decision is answered yes or no.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 0 waiting, 15 done. So far: 15 items, 468 min, unique token total unavailable (task windows may overlap without request receipts).

## Latest changes

- Rank coding at 0

## Now

- nothing running

## Done, newest first

- **rq-decision Release decision for the repaired candidate**: not-adopted (2026-12-07 03:59, task 82, 2 min). The repaired candidate (f7cc183, tree fb0ce57) does not meet the release rule: it matched or beat deployed on research-queue control, Claude Code queue handoff and both ordinary-coding checks, but its queue-only Codex profile scored lower on the 33-check public coding task in the three pre-registered runs (mean 10.0 against 13.7) and over eight runs each (11.6 against 15.1). Half the candidate's public coding runs fell into a low-scoring mode with 2 or 3 of 15 functionality checks; deployed never passed fewer than 7. Deployed stays installed. The queue-only profile stays an opt-in for queue work and ordinary coding, not the Codex default for harder coding. FINDINGS.md has the decision, the tables and what is left open. Results: kept-data/2026-12-07-release-qualification.json.
- **rq-coding-more Five more public coding rounds: queue-only candidate against deployed**: measured (2026-12-07 03:57, task 81, 94 min). With eight runs each, the queue-only candidate still scored below deployed on the public task: mean 11.6 of 33 against 15.1, so the follow-up rule is not met either. The candidate's runs split in two: four scored 14 to 18, four scored 6 to 8 with only 2 or 3 of 15 functionality checks. Deployed never fell below 7 functionality checks. The low runs failed the same run-time checks (requirement failure stops the run, timeout, entry call with parameters, boolean env default): 0 of 4 low runs passed them, 4 of 4 high runs and 5 to 8 of 8 deployed runs did. Both setups mostly checked only compilation (candidate 7 of 8 runs, deployed 5 of 8), so test habits do not explain it. The candidate wrote one source file in 7 of 8 runs, deployed split the program in 6 of 8; Stock also wrote one file and scored 14, 10 and 15, so that is an observation, not a cause. Raw tokens over eight runs: candidate 5,592,488, deployed 13,361,515 (one deployed run hit the 720 s limit). Results: kept-data/2026-12-07-release-coding-follow-up.json.
- **rq-ordinary Codex ordinary coding on the release tree**: measured (2026-12-07 02:23, task 80, 41 min). The release tree kept the queue-only profile's ordinary-coding result: all three runs passed 75 of 75 hidden checks and their tests caught 13 of 13 seeded defects, as deployed's three 6 December runs did. Worker tokens: fb0ce57 2,453,274 over three runs (574,600, 756,888, 1,121,786), tree 1cd52de 2,530,089, deployed 3,527,495; fb0ce57 used 30.5% fewer than deployed. Spend for the three runs 0.073 dollars. Results: kept-data/2026-12-07-release-ordinary.json.
- **rq-claude-coding Claude Code ordinary coding on the release tree and deployed**: measured (2026-12-07 01:44, task 79, 3 min). Given a plain two-file change, Haiku 5.5 began a task before editing, finished it with its test result and committed the code in all three candidate and all three deployed runs; every run passed all seven hidden checks. Neither harness refused a write. Raw tokens: candidate 641,605 over three runs (226,719, 194,581, 220,305), deployed 760,614 (224,091, 193,303, 343,220). Cost 0.006 to 0.010 dollars per run. The finished task record stayed uncommitted in 2 of 3 candidate runs and 3 of 3 deployed runs; neither harness asks for that on an ordinary task. Results: kept-data/2026-12-07-release-claude-coding.json.
- **rq-coding Harder public coding task for the queue-only profile**: measured (2026-12-07 01:41, task 78, 64 min). The queue-only candidate scored a mean of 10.0 of 33 on the public DAG task against 13.7 for deployed and 13.0 for Stock, so it does not meet the release rule's coding part. Its runs 1 and 3 passed 2 and 3 of 15 functionality checks; deployed passed 7, 9 and 8, Stock 7, 4 and 8. Its run 2 matched the best score, 16. No candidate run was refused, interrupted or stopped by the harness; like Stock run 3 (15 of 33) they checked syntax only and never ran the pipeline. Every setup's scores span 5 to 10 points, so three runs each cannot show whether the gap is real. Raw tokens: candidate 1,246,821, deployed 4,508,274, Stock 1,087,108 over three runs each. Results: kept-data/2026-12-07-release-coding.json.
- **rq-claude Claude Code queue run on the repaired candidate**: measured (2026-12-07 00:43, task 77, 6 min). Haiku 5.5, given a plain request with no harness command, took the ready item, ran the measurement, recorded the result and committed it in all three candidate runs and all three scheduled deployed runs; a fresh reader saw the dependent item as next every time. The candidate committed the git-ignored result file itself in 3 of 3 runs; deployed in 2 of 3 (the third kept a copy in kept-data instead). Raw tokens: candidate 1,280,205 over three runs (411,760, 370,935, 497,510), deployed 1,125,693 (331,118, 384,667, 409,908), 13.7% more for the candidate. Real spend about 0.01 to 0.02 dollars per run. An extra deployed run started by mistake also passed and is reported separately. Results: kept-data/2026-12-07-release-claude.json.
- **rq-requeue Queue runs on the fixed candidate**: measured (2026-12-07 00:37, task 76, 0 min). On the frozen controller the always-loaded fix (fb0ce57) passed 15 of 36 owner controls against deployed's 14, committed and cited 10 of 10 reproduced results against 10 of 12, and left no stuck task. It passed plan saved and go-ahead in all three runs; the unfixed tree failed go-ahead in 2 of 3. The skill-only fix (9b9e7a6) passed 3 and 4 controls in two runs; its third run was cancelled after run 1 showed the worker started the baseline 18 s before the go. Raw tokens: fb0ce57 at least 5.43M over three runs, deployed at least 15.1M. Results: kept-data/2026-12-06-release-queue.json.
- **rq-queue Model-driven research queue on the repaired candidate and deployed**: measured (2026-12-07 00:37, task 73, 206 min). The patched state-driven controller could not grade any control: its pilot stopped at the deferred hold after 20 minutes, because both harnesses refuse the owner's --remove-wait from a non-lane session and the candidate's rank lock refuses a relayed --steer reorder (zero-model replays reproduce both). On the frozen 5 December controller, deployed passed 14 of 36 owner controls and committed and cited 10 of 12 reproduced results; the unfixed candidate passed 13 and committed and cited 6 of 10. The unfixed candidate failed the go-ahead control in 2 of 3 runs, which led to rq-fix and rq-fix2. Deployed used at least 15.1M raw tokens, the unfixed candidate at least 4.75M. Results: kept-data/2026-12-06-release-queue.json.
- **rq-fix2 Put the wait-for-go rule in the always-loaded Codex instructions**: adopted (2026-12-06 23:27, task 75, 2 min). The always-loaded lean Codex instructions now tell a worker asked to show the order and wait to save the plan, pause, show the queue and start no job until the owner's go. Deployed carries the same rule in its always-loaded file. The skill-only rule from rq-fix did not stop a live worker starting the baseline at 37 s, before the go at 55 s. Results: task_list/checks/75.json.
- **rq-fix Tell the queue-only Codex worker to pause and wait for the owner's go**: adopted (2026-12-06 22:54, task 74, 2 min). The queue-only Codex skill now tells a worker who is asked to show the order and wait to pause before adding jobs, show the queue, end its turn and claim nothing until the owner's go. Live queue-only workers on 6 December claimed work before the go in 2 of 3 runs; deployed's guide already had this rule. Results: task_list/checks/74.json.
- **coding Measure routine coding, records and plain English**: measured (2026-11-27 16:04, task 57, 16 min, 650,437 priced tokens). Six candidate cases of 18a9068 ran on the frozen Study 6 inputs. The four coding cases used 3,731,810 raw tokens across all roles, 15.1% below deployed (4,396,977) and 14.0% above stock (3,273,312), with every fix, regression test, maintenance change and peer claim intact. Every reader failed the frozen citation check, on the unittest module name in the rerun command or on its own temp files, while rating clarity 4 of 5. Results: follow-up/study-007/results/coding.json.
- **context Supply only the state a long-running worker needs**: measured (2026-11-27 14:41, task 55, 10 min, 1,283,741 priced tokens, finish refused 1 time). Readers now get the queue state in at most 1,024 bytes at session start, compaction, resume and takeover, and only unseen owner changes at tool and turn boundaries. On a copy of this board the runner's start note fell from 2,105 to 884 bytes, another chat's from 2,105 to 136, compaction from 2,266 to 696, and the per-prompt harness line from 153 to 0 after the first prompt. An owner steer from another chat reached the runner once in 158 bytes; deployed has no boundary delivery. Results: follow-up/study-007/results/context.json.
- **ownership Separate record closure from queue membership**: adopted (2026-11-27 14:27, task 54, 4 min, 470,332 priced tokens). adopt no longer changes queue/LANE, queue lane --replace takes an ended lane over, and queue leave removes only the leaving session. On the frozen handover board the candidate closed 446 and 447 with LANE unchanged and the ask gate open (deployed: LANE changed, ask gate refused). With that membership, 5 of the 8 saved Study 6 closures pass every other check; the saved runs passed 0. Results: follow-up/study-007/results/ownership.json.
- **record Name the regression test and commit in each record**: adopted (2026-11-27 14:21, task 53, 8 min, 842,180 priced tokens). finish now lists the tests a diff adds as file::name under Checked, read from the diff at no model cost. Replaying all 16 Study 6 coding fixes, every new line named at least one test and all resolved; the workers' own lines named one in 3 of 8 records. The always-loaded instructions grew 35 bytes, 4,735 to 4,770, to ask for the commit ID in the end message. Results: follow-up/study-007/results/record.json.
- **profile Freeze the everyday, stock and pure ECC profiles**: measured (2026-11-27 14:13, task 52, 10 min, 1,166,639 priced tokens, finish refused 1 time). Candidate 2022194 hides 316 specialist skills and commands behind slash commands and stops linking 50 custom agents. Its first request is 66,928 bytes: 35.8% below deployed (104,304) and 13.0% above stock (59,236). Pure ECC v2.2.3 sends 101,592 bytes with 313 skills and 73 agents; instructions, style, task CLI, queue skill and hooks match deployed. Results: follow-up/study-007/results/profiles.json.

## Next

- nothing ready

## Waiting on you

- nothing

## Waiting on other items

- nothing

## Skipped

- endurance Compare native goals over compaction, restart and handover: Outside this run. It belongs to the 27 November Study 7 plan. Propose it again if it is still wanted.
- decision Select daily and long-session defaults: Outside this run. It belongs to the 27 November Study 7 plan. rq-decision covers the December release question.

## Stage updates

### rq-decision follow-up rule

Fixed on 7 December after the first nine public coding runs were graded and before rounds 4 to 8 ran. The pre-registered three-run verdict stays failed. The follow-up uses the same test on all eight runs per setup: the queue-only candidate's mean of 33 checks must be at least deployed's. If it is, the coding gap is treated as unconfirmed and the decision records both results; if not, the queue-only profile does not become the Codex coding default.

### rq-decision added checks

Added on 7 December before their runs, because Claude Code ran 71 of 85 FYLD sessions from 27 November to 5 December and the release tree changes the shared finish path and the always-loaded Codex file. Claude coding: the candidate passes at least as many of three runs as deployed and leaves no open task. Codex ordinary coding: each of three fb0ce57 runs passes 75/75 checks and its tests catch 13/13 seeded defects with none failing on the reference, as deployed's three 6 December runs did.

### rq-fix v1

Fixed tree 9b9e7a6 run 1: the worker read the new skill line at 15 s and still started the baseline at 37 s, before the go at 55 s (plan failed, go-ahead failed). It ran the experiment before claiming, so 'Claim nothing' did not apply. Deployed carries the rule in its always-loaded AGENTS.md; the candidate only in the on-demand skill. Run 3 of v1 is cancelled before launch; v2 moves the rule into CODEX-LEAN.md.

### rq-queue pilot

The pilot on the patched controller stopped at its 20 minute limit with no control grades: the controller ends a run when a step's expected state never appears. The worker did commit three measurements. Cause: the owner chat was refused when removing a dependency (same rule in deployed), and the worker was refused when applying the owner's reorder with --steer (candidate only; deployed accepts it). A no-model replay on scratch boards reproduces both. The six comparison runs use the frozen 5 December controller, which grades all 12 controls on every run.

### Release

The owner released study7-coding-candidate-01 on 27 November 2026. Six candidate cases started at 15:48 UTC, at most 5.30 dollars. Endurance and decision remain proposed. The additional handover, controlled queues and real backlog have separate fixtures and ceilings. No benchmark model ran during preparation.

### Review

Candidate 18a9068 passed the stock and candidate startup checks and the private CSV grader. Both shipped ECC startup hooks exited 66. Six candidate cases can use the saved Study 6 controls for at most 5.30 dollars. Details and receipts are in follow-up/study-007/README.md.

