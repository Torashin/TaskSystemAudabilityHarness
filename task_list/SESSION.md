# Queue session

Updated by task.js when the queue changes. Queue: 0 ready, 0 taken, 0 waiting, 5 done, 2 proposed. So far: 5 items, 48 min, 4,413,329 priced tokens.

## End goal

### Project goal

Keep a usable task log, plain English and maintainable code at close to stock cost, including work that spans compaction and restarts.

### Session target

Build and test the offline adjustments from 3677d38 in this worktree: profile, record references, ownership and context. James released them on 27 November 2026. Live model runs stay held until he reviews.

### Done looks like

Choose separate everyday and long-session defaults from independently verified whole jobs and complete token meters. The acceptance rules and release steps are in PLAN.md.

### Owner steers

- 2026-11-27 14:01, owner: "make the necessary changes to improve the harness based on what we've learned so far. Improve auditability, structure, language and context management but reduce token usage as much as possible. Get started with implementing the plan, respond when review is needed and we're ready to run more tests". Changed: Released the offline stages: profile, ownership and context, plus a new record item for the test and commit references. coding, endurance and decision stay proposed until the owner approves live model runs.

### Directions recorded with queue changes

- 2026-11-27T15:47:48.023Z, owner: "Begin the six-case coding test for candidate 18a9068. From the study-5-harness-plan worktree, record the release and run: node follow-up/study-007/coding.cjs run study7-coding-candidate-01. Test whether the candidate uses at least 15% fewer raw tokens than deployed while retaining clear handovers, readable code and good coding practices.". Changed: Rank coding at 0

## Now

- nothing running

## Decisions and open questions, newest first

- coding (task 57): The target margin is 5,620 tokens, smaller than the reader spread of 134,989 to 417,530 in one arm, so a repeat could miss it. The frozen reader grade counts module names in commands and readers' own temp files as unresolved citations; whether to change that grader is the owner's call. The ECC arm, the multi-file handover task, endurance and decision stay unreleased.
- context (task 55): Effects on model behaviour and whole-job tokens are unmeasured; the endurance stage runs them. The boundary hook adds about 60 ms per tool call. Codex's handling of PreToolUse additionalContext is untested.
- ownership (task 54): The other 3 saved closures also lacked the follow-up question; deployed's ask gate refused it after adoption, but whether the fix recovers them needs a live run. After an explicit takeover of the paused board the ask gate still refuses questions, because other workers' taken items count as running: holds are for the endurance stage.
- record (task 53): A test changed without a new definition is not listed; the line then says none.
- profile (task 52): Drift from Study 6 is -149 to -239 bytes per profile; only folder paths differ and their counts are in profiles.json, so the cause is inferred, not proven. test_install_version.js was not run here: it needs a clone of harness-history.bundle at deploy.

## Done, newest first

- **coding Measure routine coding, records and plain English**: measured (2026-11-27 16:04, task 57, 16 min, 650,437 priced tokens). Six candidate cases of 18a9068 ran on the frozen Study 6 inputs. The four coding cases used 3,731,810 raw tokens across all roles, 15.1% below deployed (4,396,977) and 14.0% above stock (3,273,312), with every fix, regression test, maintenance change and peer claim intact. Every reader failed the frozen citation check, on the unittest module name in the rerun command or on its own temp files, while rating clarity 4 of 5. Results: follow-up/study-007/results/coding.json.
- **context Supply only the state a long-running worker needs**: measured (2026-11-27 14:41, task 55, 10 min, 1,283,741 priced tokens, finish refused 1 time). Readers now get the queue state in at most 1,024 bytes at session start, compaction, resume and takeover, and only unseen owner changes at tool and turn boundaries. On a copy of this board the runner's start note fell from 2,105 to 884 bytes, another chat's from 2,105 to 136, compaction from 2,266 to 696, and the per-prompt harness line from 153 to 0 after the first prompt. An owner steer from another chat reached the runner once in 158 bytes; deployed has no boundary delivery. Results: follow-up/study-007/results/context.json.
- **ownership Separate record closure from queue membership**: adopted (2026-11-27 14:27, task 54, 4 min, 470,332 priced tokens). adopt no longer changes queue/LANE, queue lane --replace takes an ended lane over, and queue leave removes only the leaving session. On the frozen handover board the candidate closed 446 and 447 with LANE unchanged and the ask gate open (deployed: LANE changed, ask gate refused). With that membership, 5 of the 8 saved Study 6 closures pass every other check; the saved runs passed 0. Results: follow-up/study-007/results/ownership.json.
- **record Name the regression test and commit in each record**: adopted (2026-11-27 14:21, task 53, 8 min, 842,180 priced tokens). finish now lists the tests a diff adds as file::name under Checked, read from the diff at no model cost. Replaying all 16 Study 6 coding fixes, every new line named at least one test and all resolved; the workers' own lines named one in 3 of 8 records. The always-loaded instructions grew 35 bytes, 4,735 to 4,770, to ask for the commit ID in the end message. Results: follow-up/study-007/results/record.json.
- **profile Freeze the everyday, stock and pure ECC profiles**: measured (2026-11-27 14:13, task 52, 10 min, 1,166,639 priced tokens, finish refused 1 time). Candidate 2022194 hides 316 specialist skills and commands behind slash commands and stops linking 50 custom agents. Its first request is 66,928 bytes: 35.8% below deployed (104,304) and 13.0% above stock (59,236). Pure ECC v2.2.3 sends 101,592 bytes with 313 skills and 73 agents; instructions, style, task CLI, queue skill and hooks match deployed. Results: follow-up/study-007/results/profiles.json.

## Next

- nothing ready

## Proposed, waiting for the queue session

- endurance Compare native goals over compaction, restart and handover
- decision Select daily and long-session defaults

## Waiting on you

- nothing

## Waiting on other items

- nothing

## Stage updates

### Release

The owner released study7-coding-candidate-01 on 27 November 2026. Six candidate cases started at 15:48 UTC, at most 5.30 dollars. Endurance and decision remain proposed. The additional handover, controlled queues and real backlog have separate fixtures and ceilings. No benchmark model ran during preparation.

### Review

Candidate 18a9068 passed the stock and candidate startup checks and the private CSV grader. Both shipped ECC startup hooks exited 66. Six candidate cases can use the saved Study 6 controls for at most 5.30 dollars. Details and receipts are in follow-up/study-007/README.md.

