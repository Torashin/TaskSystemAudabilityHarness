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

Queue: 1 ready, 0 taken, 0 waiting, 4 done, 2 proposed. So far: 4 items, 22 min, 0 priced tokens.

## Now

- nothing running

## Done, newest first

- **model-brief Assign a model and hand off one small research task**: adopted (2026-11-29 23:05, task 75, 6 min). Two assigned sessions each took one confirmation after release. The compact research brief used 709 bytes against 1,882 and worked from an empty worker home. Untagged item and brief hashes matched the preceding revision. Results: follow-up/fyld-queue/model-brief.json.
- **first-pass Close a coding item from its first passing check**: adopted (2026-11-29 22:59, task 74, 9 min). One passing invocation closed the repaired coding item. Changes to the claimed source or test invalidated the observed check. A dependent needed a committed receipt and matching inputs. Results: follow-up/fyld-queue/first-pass.json.
- **finish-gates Remove two avoidable finish failures**: adopted (2026-11-29 22:49, task 73, 4 min). Test-only copies now close with both file ranges recorded. Copies touching production still block. Windows passed 70 checks and the network-disabled Linux pilot image passed 6. Results: follow-up/fyld-queue/finish-gates.json.
- **owner-controls Restore the candidate's owner controls and result citations**: adopted (2026-11-29 22:44, task 72, 3 min). 71 checks passed, including independent steer delivery across resume, pause and release, and result capture. A dependency named owner-controls now waits for the item. Results: follow-up/fyld-queue/owner-controls.json.

## Next

1. comparison Compare the revised candidate with stock, deployed and Superpowers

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

### Action plan

1. **Restore the candidate's owner controls and result citations.** Deployed passed 8 of 12 live controls. Carry the frozen candidate into the working harness, then exercise pause, reorder, restart, independent worker delivery and evidence capture. Expect each worker to see each new steer once and idle hooks to emit zero repeated text.
2. **Remove two avoidable finish failures.** All four reviewed harness runs hit test duplication. A separate Linux pilot stalled on Python input. Report copies added only in tests, keep production copies blocking, and give the Python scorer a regular input file. Expect useful evidence with fewer retries and no stalled record.
3. **Close a coding item from its first passing check.** The frozen candidate repeated three green suites on unchanged files. Let a claimed coding item capture one real check against its declared inputs. Refuse stale evidence after a source or test edit. Expect one passing invocation, a hash and a reproducible command for its reader.
4. **Assign a model and hand off one small research task.** Model-specific items can use existing claims and prerequisites. Add an optional model label and a short worker brief with the item, owner constraints and required evidence. Expect two independent items and a waiting merge to work without loading the full queue into each helper.
5. **Compare the revised candidate with stock, deployed and Superpowers.** A single archived run cannot establish a saving. Run matched synthetic trials, grade the artifacts, capture all available token meters and show the controls alongside the historical workload scores. Expect to learn where the candidate earns its extra requests.

Future consideration: exploration levels and autonomous probes. The earlier endurance and release proposals remain parked for their own study.

