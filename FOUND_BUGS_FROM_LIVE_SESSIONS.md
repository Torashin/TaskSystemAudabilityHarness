# Found bugs from live sessions

## 26 November 2026 · Long owner messages fill the session page

**Open.** Seen on the FYLD reconstruction queue. A steer reached 845 characters on one line. The session page displayed the entire message and the recorded change together. Earlier steers had already been shortened by hand and the next `queue steer` brought the problem back.

**Reproduction.** In a disposable queue with one item, run `task.js queue steer "<a long owner message>" --change "Save the paired evidence."`, then `task.js queue page`. A test with a 681-character message produced a 746-character line in `SESSION.md`. A manual edit to that page disappears on refresh.

**Cause.** `steer()` writes both strings to the owner-steers section in `queue/GOAL.md`. `refreshPage()` copies that section into the session page. The section also feeds item briefs and the five most recent entries in the session handover. [Queue implementation](harness/task-system/queue.js) · [Existing steer test](harness/task-system/tests/test_queue_integrity.js)

**Expected behaviour.** Keep the dated original message available for audit. Show a short, plain-English account of what the owner asked and what was decided on the session page. Check that a second steer and a page refresh both preserve the summaries, the recorded words and the order of decisions.

**Live workaround.** FYLD keeps the originals in `task_list/STEERS_FULL.md` and short dated summaries in the goal's owner-steers section. Its board links directly to the goal. The installed harness reads the goal from `queue/GOAL.md`.
