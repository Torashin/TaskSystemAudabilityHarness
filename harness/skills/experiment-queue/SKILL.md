---
name: experiment-queue
description: "Run ordered jobs, handoffs and owner-steered research. Save the plan and holds, then claim, verify and commit each result."
---

# Running a queue

`T` means the `node ".../task.js"` command in your global instructions, run in the project directory. Use one ordinary task for one change. Use a queue for separate jobs with priorities, dependencies or unattended work.

## Plan and hold

Keep the plan in `task_list/SESSION.md`. Set it with `T queue goal --goal "<objective>" --target "<run>" --done "<success test>"`. Add jobs with `T queue add "<job>" --id <id> --rank <n> --goal "<outcome>" --plan "<steps>"`. Add `--adopt-if "<rule>"` for a decision. A bare dependency waits for completion, `--waits-on <id>:result` for a committed result, `:adopted` for an adopted result. Use `--waits-on "owner: <decision>"` for an owner hold.

When the owner asks to see the order and wait, run `T queue pause "<owner's words>"` before adding jobs, show `T queue` and end your turn. Claim nothing until the owner's go. The pause survives a restart. A running job may finish.

## Run and verify

On the owner's go, run `T queue release`. If you are the worker, find and claim the first ready job in the same shell call after release succeeds. Use `T next`, then `T begin --from <id> --files <paths>` before editing. The owner can steer from a separate chat. Workers do the jobs. Add `--lane <worker>` for a named assignment or `--model <label>` for a model assignment. Match the model on the worker's claim with `--model` or `HARNESS_MODEL`. Give helpers distinct `T next <id> --brief` outputs. Use `--brief --compact` for a short research handoff. Each worker claims and finishes its own item.

Check the inputs in the brief. Record missing evidence.

- For code, reproduce the failure and replace `node verify.cjs` with the regression test. Put `--run` last. Everything after it goes to the test.

  `T finish --item <id> --verdict adopted --summary "<what passed>" --commit "<commit message>" --run node verify.cjs`

- For research, save each run to a separate file. Say what changed, what you found and what follows.

  `T finish --item <id> --verdict measured --result <file> --checked "<command> -> <result>" --summary "<finding>" --commit "<commit message>"`

Record failed or inconclusive work with its cause. If told to stop after this job or leave the next job unclaimed, run `T queue leave` before finishing your last job and stop after its commit. Otherwise run `T next` again. Stop on a pause or when no item is ready and no proposal waits. If the queue is stuck, correct the named wait or skip the blocked item with its reason.

## Owner controls

- Record a direction with `T queue steer "<owner's words>" --change "<what changed>"`. Use `--steer "<owner's words>"` on add, rank or skip to record the change once. Reorder with `T queue rank <id> <n>`. Cancel a running item with `T queue skip <id> "<reason>"`. Its worker stops the job and closes its record with the measured outcome or an inconclusive verdict.
- A research session submits `T queue add "<job>" --id <id> --proposed`. The queue worker decides pending proposals before claiming another item. Accept with `T queue rank <id> <n>` or reject with `T queue skip <id> "<reason>"`.
- `T queue status` shows changes since the last check. Use `--full` after a restart. A second worker joins with `T queue lane`. A lane starts unattended: it can't ask questions, so it records its decisions in the result. When the owner is present, run `T queue lane --mode interactive`, and `T queue lane --mode unattended` when they leave.
- When the owner confirms an earlier session ended, take over with `T queue lane --replace <lane>` and `T adopt <id>`. To close only its records, adopt each named record and use `T finish --task <id>`. Leave the lane memberships in place. `T queue leave` releases only the departing worker's lane.
- When the owner asks to pause or to finish the current job and wait, use `T queue pause "<owner's words>"` at once. Answer an owner's question and continue the authorized work in the same turn. Record standing owner rules in `task_list/queue/RULES.md`. Use `T queue note "<stage>" "<update>"` for a result the record does not already cover, `--replace "<old text>"` to correct it or `--archive` to retire it.
