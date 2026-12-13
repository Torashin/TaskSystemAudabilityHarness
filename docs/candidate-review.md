# Candidate changes and verification

12 December 2026 · Tasks 109 and 110 · [Current results](quick-pilot.md) · [Earlier comparison](quick109a.md)

Candidate `c91e00a` contains both changes. They were tested against isolated dev `c423e6b`. The installed copy is unchanged. The earlier review used candidate `32884d2`.

## 1. Show one working finish command

The [job brief](../harness/task-system/job-brief.js#L17) and [finish help](../harness/task-system/lean.js#L401) now share one example for coding and another for research. The [queue guide](../harness/skills/experiment-queue/SKILL.md) explains the same rule. The previous brief divided a command with “then” and omitted the coding summary.

> Put `--run` last. Everything after it goes to the test program. Include a short finding so the next person can see what passed.

```powershell
node "$HOME/.claude/task-system/task.js" finish --item median --verdict adopted --summary "Odd, even and empty inputs passed." --commit "Add median" --run node test/stats.test.js
```

The example assumes the worker has already claimed the item. For a research measurement, show the existing `--result` form separately. Do not guess which arguments belong to a test. Some tests legitimately take flags named `--summary` or `--commit`.

**Evidence.** In quick109a, candidate Claude placed its summary and commit message after `--run` in case 3. The [parser](../harness/task-system/lean.js#L48) passes all remaining arguments to the child process. In median110a, both candidate workers recorded valid summaries with `--result`. The trial therefore cannot measure the effect of the revised `--run` example by itself.

**Verification.** Putting `--run` first in a disposable fixture sent four extra arguments to the check. The summary stayed blank and HEAD stayed at the initial commit. The [automated test](../harness/task-system/tests/test_verified_check.js) now executes the example in finish help. It verifies the exact arguments, saved summary and commit subject.

## 2. Show when a result link points to different bytes

The [result reader](../harness/task-system/queue-flow.js#L37) compares the file with the saved SHA-256 even when the ledger holds the result. The [flow page](../harness/task-system/queue-flow-view.js#L55) keeps the saved values and hides links to changed, missing or unverified files. Regenerate the page with `task.js queue flow` to check the current files.

> **Trial A recorded 12 seconds.** The linked file has changed since this result was saved. Read the saved result in the task record before comparing runs.

**Reproduction.** In isolated copies of both builds, use the existing queue fixture. Record `out.json` with a small synthetic row A. Commit the result and ledger. Add a review waiting on `trial:result`. Replace the file with row B and render the flow again before and after committing B.

| File state | Dev and prior candidate | Candidate c91e00a | Queue in both builds |
|---|---|---|---|
| A recorded and committed | A, link to A | A, link to A | Review ready |
| B on disk, A in Git | A, link to B without warning | A, warning, no link | Review ready |
| B committed | A, link to B without warning | A, warning, no link | Review blocked |

The [dependency check](../harness/task-system/queue.js#L121) compares the committed result with the citation. The page links to the working file. These are different questions. Keep the dependency rule intact. Test unchanged, replaced, missing and restored files with small and large receipts. Use the existing ledger, hash and page. A second results database would create another copy to keep in sync.

## What the owner should see

Use the existing `SESSION.md` for the current decision and `results.jsonl` for the evidence. Keep each run's output at a unique path. Label older results as replaced for a specific comparison and keep them available for replay. The newest run may be incomplete.

Here is a plain-English entry using [the archived median pilot](benchmark-results-110.json).

> **Keep deployed for now.** All eight submissions passed. Candidate finished the Codex queue 72 seconds sooner. A reader verified both Claude handoffs after the scorer missed them. Try steering a running job before a longer trial. Evidence is in median110a, cases 3–6.

The owner's FYLD workflow notes highlight two checks worth reusing. Identify the exact inputs before comparing results and separate waiting time from work. For a research job, put the run ID, parent input digest, tested change, result, and reason for any exclusion in the existing result file. If a job waits for a shared resource, record when it queued, acquired the resource, began work and finished. Keep experiment-specific frame, mask and calibration checks in that project's measurements. A summary should explain what changed and what decision follows.

## What to test next

For experiment queues use [stock Claude Code with /goal](testing-procedure.md#stock-claude-code-with-goal) as the native reference. Compare the same goal with candidate installed. Keep the dev comparison for detecting regressions. The two questions need separate results.

The offline parser replay accepted the earlier case 3 handoff and both disputed median110a answers. The original grades remain in the archived reports. Keep testing handoffs against actual board state. A handoff correction cannot repair the earlier invalid check record or empty summary.
