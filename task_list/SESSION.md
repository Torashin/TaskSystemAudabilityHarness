# Queue session

<!-- task.js plan: start -->
## Project goal

Make the Fyld research queue cheaper to run while preserving owner control and verifiable results. Owner request, 29 November 2026.

## Session target

Test the revised candidate stage by stage in this checkout. Use one live SESSION.md and regression checks of at most 60 seconds.

## Done looks like

Each stage has a command and outcome. The comparison identifies the setup, grade, tokens and limits of every measured run.

<!-- task.js plan: end -->

## Queue status

Queue: 1 ready, 0 taken, 0 waiting, 8 done, 2 proposed. So far: 8 items, 59 min, token usage unmeasured.

## Now

- nothing running

## Done, newest first

- **meter-coverage Show missing token meters on the session page and in reports**: adopted (2026-11-29 23:44, task 80, 3 min). Queue totals now say when token usage is unmeasured. Partial totals give the number of items with a meter, and a measured zero stays zero on the page and in reports. Results: follow-up/fyld-queue/meter-coverage.json.
- **native-check Exercise verified closure in the real Windows worker sandbox**: adopted (2026-11-29 23:41, task 79, 3 min). The real Windows sandbox can verify regular inputs through the native path resolver. A red check stayed open, the first green closed it, and the dependent waited for the proof commit. Results: follow-up/fyld-queue/native-check.json.
- **claim-hint Show the first-pass command on a direct coding claim**: not-adopted (2026-11-29 23:37, task 78, 6 min). The hint prompted 2 of 2 workers to try verified closing. The native Windows runtime rejected the source twice. Both missed the committed handoff requirement, so the hint was removed. Results: follow-up/fyld-queue/claim-hint.json.
- **comparison Compare the revised candidate with stock, deployed and Superpowers**: measured (2026-11-29 23:30, task 76, 25 min). Ten Haiku runs repaired all four hidden cases. Both candidates committed two handoffs before cutoff. Stock and Superpowers completed two full turns each. Six token meters are lower bounds. Results: follow-up/fyld-queue/comparison.json.
- **model-brief Assign a model and hand off one small research task**: adopted (2026-11-29 23:05, task 75, 6 min). Two assigned sessions each took one confirmation after release. The compact research brief used 709 bytes against 1,882 and worked from an empty worker home. Untagged item and brief hashes matched the preceding revision. Results: follow-up/fyld-queue/model-brief.json.
- **first-pass Close a coding item from its first passing check**: adopted (2026-11-29 22:59, task 74, 9 min). One passing invocation closed the repaired coding item. Changes to the claimed source or test invalidated the observed check. A dependent needed a committed receipt and matching inputs. Results: follow-up/fyld-queue/first-pass.json.
- **finish-gates Remove two avoidable finish failures**: adopted (2026-11-29 22:49, task 73, 4 min). Test-only copies now close with both file ranges recorded. Copies touching production still block. Windows passed 70 checks and the network-disabled Linux pilot image passed 6. Results: follow-up/fyld-queue/finish-gates.json.
- **owner-controls Restore the candidate's owner controls and result citations**: adopted (2026-11-29 22:44, task 72, 3 min). 71 checks passed, including independent steer delivery across resume, pause and release, and result capture. A dependency named owner-controls now waits for the item. Results: follow-up/fyld-queue/owner-controls.json.

## Next

1. worker-brief Compare a full worker with a task-only worker on the repaired candidate

## Proposed, waiting for the queue session

- endurance Compare native goals over compaction, restart and handover
- decision Select daily and long-session defaults

## Waiting on you

- nothing

## Waiting on other items

- nothing

## History

5 archived items. 5 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Claim hint trial

Decision: removed the hint. Both additional workers tried the verified command, against 0/2 before. Both repaired 4/4 and ran one public pass, but the native sandbox rejected its own regular source file on both attempts. Neither committed a handoff by 60 seconds. The prespecified keep rule required two committed handoffs and at least one input-bound receipt. See follow-up/fyld-queue/claim-hint.json. The underlying refusal is queued as native-check.

### Benchmark results

Two one-minute Haiku runs per setup on one repair. All ten scored 4/4 hidden cases with one observed public pass. Stock and Superpowers finished 2/2 turns and committed 2/2 handoffs. The frozen and revised candidates each committed 2/2 and reached the cutoff in both. Deployed committed 0/2 complete handoffs. Raw tokens across the two runs were 364,716 stock and 480,382 Superpowers. Interrupted meters gave lower bounds of 822,501 deployed, 934,811 frozen and 898,096 revised. The grader replayed all ten checkouts against a 4/4 reference and a 1/4 seeded fault. The full Windows harness passed 386 checks. The compact research brief used 709 bytes against 1,639. See follow-up/fyld-queue/comparison.json and regression.json.

### Action plan

1. **Restore the candidate's owner controls and result citations.** Deployed passed 8 of 12 live controls. Carry the frozen candidate into the working harness, then exercise pause, reorder, restart, independent worker delivery and evidence capture. Expect each worker to see each new steer once and idle hooks to emit zero repeated text.
2. **Remove two avoidable finish failures.** All four reviewed harness runs hit test duplication. A separate Linux pilot stalled on Python input. Report copies added only in tests, keep production copies blocking, and give the Python scorer a regular input file. Expect useful evidence with fewer retries and no stalled record.
3. **Close a coding item from its first passing check.** The frozen candidate repeated three green suites on unchanged files. Let a claimed coding item capture one real check against its declared inputs. Refuse stale evidence after a source or test edit. Expect one passing invocation, a hash and a reproducible command for its reader.
4. **Assign a model and hand off one small research task.** Model-specific items can use existing claims and prerequisites. Add an optional model label and a short worker brief with the item, owner constraints and required evidence. Expect two independent items and a waiting merge to work without loading the full queue into each helper.
5. **Compare the revised candidate with stock, deployed and Superpowers.** A single archived run cannot establish a saving. Run matched synthetic trials, grade the artifacts, capture all available token meters and show the controls alongside the historical workload scores. Expect to learn where the candidate earns its extra requests.
6. **Show the verified command on a direct coding claim.** Both revised live workers claimed code and closed it manually. Show the option once at claim time when code is listed. Expect more workers to capture a first pass directly, with no extra text for ordinary tasks or data-only research. Test this as a separate follow-up.
7. **Verify closing a task inside the native Windows worker.** A live worker could read its source and pass its test, but verified finish refused that file. Reproduce the command in the same isolated runtime and correct the cause. Expect an unmodified source and test to produce committed proof while missing, changing or linked inputs still fail.
8. **Show token meter coverage.** SESSION.md displayed five unmetered tasks as zero priced tokens. Distinguish a measured zero from missing data in the page and queue report. Expect owners to see how many item costs were counted.
9. **Compare the two worker entry points on the repaired candidate.** Give a full worker and an otherwise stock worker the same compact, directly assigned task and standalone CLI access. Expect the lighter worker to return the same input-bound evidence with less startup context. Measure one 60-second trial per mode and record incomplete meters as lower bounds.

Future consideration: exploration levels and autonomous probes. The earlier endurance and release proposals remain parked for their own study.

