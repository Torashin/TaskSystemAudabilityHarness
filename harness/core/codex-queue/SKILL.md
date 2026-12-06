---
name: experiment-queue
description: "Run ordered jobs, audited handoffs and owner-steered research. Save owner holds, claim one job, verify and commit its result."
---

# Running a queue

Use `T` from the installed instructions. Keep the plan in `task_list/SESSION.md`. A single change uses an ordinary task.

The owner or dispatcher sets `T queue goal --goal "<objective>" --target "<run>" --done "<success test>"` and `T queue add "<job>" --id <id> --rank <n>` per job. Add `--waits-on <id>:result` for a committed result, or `--lane <worker>` for a named assignment. Save an owner hold with `T queue pause "<owner's words>"`. When the owner asks to see the order and wait, run `T queue pause "<owner's words>"` before adding jobs, show `T queue` and end your turn. Claim nothing until the owner's go. A separate owner chat steers workers and answers status questions. Workers run the experiments.

On the owner's go, run `T queue release`. If you also work the queue, claim the first authorized job in the same shell call after release succeeds. Use `T next` to find a job and `T begin --from <id> --files <paths>` to claim it. Work from the brief it prints. A second worker joins with `T queue lane`.

Check the named inputs first. If one is missing, record the paths checked, close the experiment as inconclusive and move on. A substitute needs its own question. Check an inventory against the files. For a fix, reproduce the bug and run its regression. Reuse a passing check when its inputs and revision match. Run required release checks on the revision proposed for main.

For an audited code change run `T finish --item <id> --verdict adopted --commit "<one line>" --run <program> <test arguments>` after editing. A pass writes the command, output, input hashes and ledger row and commits the named files. For a failure, read the saved log and fix the cause. For research use `T finish --item <id> --verdict measured --result <file> --checked "<command> -> <result>" --summary "<finding>" --commit "<one line>"`. A result-dependent job waits for the committed result and citation.

Record a direction with `T queue steer "<owner's words>" --change "<what changed>"`, a reorder with `T queue rank <id> <n> --steer "<owner's words>"`, or cancellation with `T queue skip <id> "<reason>" --steer "<owner's words>"`. A cancelled worker closes its job `inconclusive` with the reason. `T queue status` shows changes since the last check. Use `--full` on restart. `T queue leave` releases this worker's lane.
