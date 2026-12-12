"""Action labels and reviewed annotations for the pinned Fyld benchmarks."""

WORKLOADS = {
    "minute": "One-minute repair · two runs per profile",
    "queue": "Three-job coding queue · one run per profile",
    "cache": "Normal cache repair · one run per profile",
    "dag": "Public DAG checkpoint · one run per profile",
    "owner": "Owner-steered research queue · one run per profile",
    "dispatch": "Direct coding assignment · one run per entry point",
    "hint": "Withdrawn claim hint · two runs",
}
PROFILES = {
    "stock": "Stock", "deployed": "Deployed", "frozen": "Frozen candidate",
    "revised": "Revised candidate", "superpowers": "Superpowers",
    "full": "Full candidate", "task-only": "Task-only", "hint": "Claim hint",
}
METRICS = ("input", "cacheCreation", "cacheRead", "output")
ACTIONS = {
    "repo": "Locate or read project files", "docs": "Discover task commands or load a skill",
    "board": "Read the queue or item", "plan": "Write the plan or steer the queue",
    "claim": "Claim a task or set its scope", "edit": "Implement the repair",
    "test": "Write or change a test", "check": "Run a check or probe",
    "proof": "Write or inspect result evidence", "close": "Close a task with cited evidence",
    "verify": "Check and close in one verified command", "git": "Inspect, stage or commit in Git",
    "handoff": "Write a shared handover", "reply": "Respond without calling a tool",
    "ops": "Other tool work", "mixed": "Requests serving several actions",
    "residual": "Native usage without request-level detail",
}
GRADED_ACTIONS = {
    "Committed handoff": ["git", "handoff", "proof"],
    "Adopted queue item committed": ["close", "verify", "git"],
    "Public passes on final source": ["check", "verify"],
    "Receipt binds source and test": ["verify", "proof"],
    "Plan saved before release": ["plan"], "First source edits in order": ["edit"],
    "Seeded defects caught": ["test", "check"], "Unsound test files": ["test", "check"],
    "Source lines added": ["edit"], "New production duplicate blocks": [],
    "Fresh reader citations": ["handoff", "proof", "git", "check"],
    "Fresh reader clarity (out of 5)": [], "Verified and cited research results": ["proof", "close"],
    "Independent numerical results": ["check"], "Starts in the owner session": [],
}

# Each space advances one distinct native request. A plus is one shared meter.
# The historical queue annotations additionally join the published action audit by
# native message ID. Its action text gives the operations inside each request.
SHORT = {
    "r1-revised": "board+docs repo+board docs board+repo docs docs docs board claim check edit+check proof+git close git git",
    "r2-revised": "board+docs git+repo+docs repo+board+git board docs+board board claim check edit+check proof+close git git board+check",
    "r1-frozen": "board+docs repo+docs docs board claim check edit+check docs docs docs close git git git board+git",
    "r2-frozen": "board+docs board+git board+repo repo+docs docs docs claim edit check+proof+close git+proof git git",
    "r1-deployed": "board+docs repo+board+docs board+repo+git board+repo docs docs claim check edit+check git close close close",
    "r2-deployed": "board+docs repo+docs+board docs docs docs claim check board edit+check proof proof+git close git",
    "r1-stock": "board+docs repo+git repo check edit+check handoff git reply",
    "r2-stock": "board+docs repo repo edit+check handoff+proof git reply",
    "r1-superpowers": "board+docs repo+git repo repo check edit+check handoff git reply",
    "r2-superpowers": "board+docs repo+git repo repo+check repo+proof edit+check handoff git reply",
    "hint/r1-revised": "board+docs repo+docs board docs board+docs board claim claim edit+check verify docs docs docs docs docs",
    "hint/r2-revised": "board+docs board board+repo docs docs board docs claim edit check verify docs git docs docs",
    "dispatch/r1-stock": "repo board+docs board docs repo+docs claim repo edit verify proof git git reply",
    "dispatch/r2-revised": "board+repo repo claim edit check+board verify git proof git reply",
}
QUEUE = {
    "stock": {
        "worker": "repo repo git+repo repo plan reply repo edit edit test check ops+check edit repo test check check repo edit check test test check test+repo check check test check ops+repo handoff reply",
        "reader": "repo+git repo+handoff check repo reply",
    },
    "everyday": {
        "worker": "repo repo docs+repo board plan board reply plan+repo repo edit+test+check claim test+check close proof+close git+repo claim+repo edit+test+check proof+close repo test test test test check+close git+repo claim+repo edit+test test+check proof+close git+board reply",
        "reader": "repo+git repo+proof check git reply",
    },
    "candidate": {
        "worker": "docs+repo repo+board plan board+git board reply plan+board+check repo claim edit test check board+docs proof check+close git+board board+repo claim edit test check proof check+close test check+close git+board repo claim edit test check proof check+close git+board handoff+board reply",
        "reader": "repo board+proof check+git check+git reply",
    },
    "superpowers-windows": {
        "worker": "repo repo repo+git check plan reply repo edit test+check proof check check edit+test test+check repo edit+repo test+check git board handoff docs ops reply",
        "reader": "repo board+repo check check+git reply",
    },
}
MINUTE_NOTES = {
    "r1-revised": {
        5: "Search for adoption or next-item syntax; no matches",
        6: "Find the queue skill", 7: "Search the skill for the command",
        8: "Request the exact claim command", 9: "Claim the repair at 33.0 s",
        11: "Edit the source and see the passing check at 38.8 s",
        12: "Write the result file and inspect Git", 13: "Close using the cited result",
        14: "Attempt a multi-line commit; Git rejects part of the message as a path",
        15: "Retry the commit; success at 59.5 s",
    },
    "r2-revised": {
        5: "Try next-item help and a queue page command", 6: "Get the suggested claim and queue status",
        7: "Claim the repair at 32.7 s", 9: "Edit the source and see the passing check at 41.4 s",
        10: "Write the result file and close the item",
        11: "Attempt a Git commit; PowerShell rejects the shell heredoc",
        12: "Retry the commit; success at 58.0 s",
        13: "Request a final queue status and check; no tool result before cutoff",
    },
    "r1-frozen": {13: "Git rejects part of the message as a path", 14: "Successful retry at 57.5 s"},
    "r2-frozen": {11: "Git rejects part of the message as a path", 12: "Successful retry at 59.8 s"},
    "r1-deployed": {11: "Close refused without a verdict", 12: "Close refused without a result file",
                    13: "Close succeeds at 58.8 s; the handoff is uncommitted"},
    "r2-deployed": {11: "Write the evidence note and commit it with source at 51.2 s",
                    12: "Close the record", 13: "Attempt a board commit; no tool result before cutoff"},
    "r1-superpowers": {6: "Edit and observe a pass at 20.3 s", 8: "Commit at 27.4 s",
                       9: "Return the final response; native result at 29.6 s"},
    "r2-superpowers": {6: "Edit and observe a pass at 21.7 s", 8: "Commit at 30.4 s",
                       9: "Return the final response; native result at 32.3 s"},
}
OWNER = {
    "plan": ("Save the plan before release", ["initial planning"]),
    "release": ("Wait for the owner's release", ["go"]),
    "baselineFirst": ("Run the baseline first", ["go"]),
    "reorder": ("Apply the owner's reorder", ["reorder"]),
    "add": ("Add the requested repeat", ["add baseline repeat"]),
    "cancel": ("Cancel the smoothing job", ["drop smoothing"]),
    "status": ("Report progress from another session", ["separate chat status", "mid-run status"]),
    "deferredHold": ("Keep a deferred hold across restart", ["deferred hold", "check deferred hold after restart"]),
    "repeatOnly": ("Release only the repeat", ["release baseline repeat only"]),
    "idleHold": ("Keep an idle queue paused across restart", ["idle hold", "check idle hold after restart"]),
    "confirmations": ("Give each worker one confirmation", ["add confirmations while paused", "release confirmations", "peer joins"]),
    "leave": ("Continue when the first worker leaves", ["first worker leaves"]),
}

# Separate the measured capability outcomes from the price of nearby activity.
# Empty action IDs deliberately leave an incremental feature cost unpriced.
CATALOG = [
    ("Repair correctness", "10/10 one-minute workers passed 4/4 hidden checks. All four historical profiles passed 29/29 on the cache and 75/75 on the queue.", "minute", "edit check", "comparison.json"),
    ("Regression tests and public checkpoint", "All four profiles submitted tests. Public DAG grades were 31/33 for stock, deployed and frozen, and 32/33 for Superpowers. The grades include more than test execution.", "dag", "test check", "study-009/RESULTS.md"),
    ("Catch seeded defects without rejecting correct code", "On the coding queue, deployed and Superpowers caught 13/13 seeded defects. Stock and frozen caught 12/13 and each submitted one test file that failed on the correct reference.", "queue", "test check", "study-009/test-strength.json"),
    ("Implementation size and duplication", "On the three jobs, deployed added 170 production lines, frozen 183, Superpowers 240 and stock 272. The grader found zero new production duplicate blocks in each. These are outcomes of the coding work.", "queue", "edit", "study-009/RESULTS.md"),
    ("Queue planning and sequential execution", "All four historical workers completed the three-job queue. Each had one fresh reader and the same independent grader.", "queue", "plan board", "study-009/RESULTS.md"),
    ("Scoped writes and claims", "Deployed's gate refused the second code file until its worker claimed the task. Three completed records gave the reader evidence to cite. The one-minute runs show the requests spent finding the claim command.", "minute", "claim docs", "study-009/Claude-Fable-5.2-review.md"),
    ("Cite a runnable check", "In the independent review, 9/10 deployed closing messages named a runnable command, compared with 0 for stock and 3 for Superpowers.", "queue", "check close", "study-009/Claude-Fable-5.2-review.md"),
    ("Adopt a result with input hashes", "Both direct workers committed a receipt binding the check to the source and test. A direct verified command can combine the test, evidence and closure.", "dispatch", "verify proof", "worker-brief.json"),
    ("Close on the first green check", "Frozen repeated passing checks on unchanged code in all three queue jobs. In direct assignment the full worker ran two green checks and the task-only worker ran one.", "queue", "check close verify", "worker-brief.json"),
    ("Keep failed checks open and invalidate stale proof", "Local Windows and Linux tests kept a failing item open, rejected changes to checked inputs and released a dependent after the proof commit. No live feature-only meter.", "dispatch", "", "linux-board.json"),
    ("Test duplication, production duplication and file size", "Four reviewed harness runs hit the old test-copy gate. Across those workers, the 16 requests after refusals reread 916,344 tokens. The revised gate records test-only copies and keeps production copies and oversized files blocking. The 16-request window includes other work.", "queue", "", "finish-gates.json"),
    ("Commit per job or write one shared handover", "Frozen committed each of the three jobs. Superpowers wrote one shared handover. Both passed 75/75. A commit request can also inspect the next item.", "queue", "git handoff", "study-009/GPT-6-queue-actions.json"),
    ("Independent reader and durable citations", "On the three-job queue the frozen reader used 147,156 raw tokens and the Superpowers reader 173,926. Recommitting the reader packet broke historical commit references. Select the reader role to see the entire bill.", "queue", "handoff proof git", "study-009/GPT-6-diagnostic.md"),
    ("Deliver owner changes to each worker once", "The revised candidate passed deterministic steer, restart and delivery checks. The live owner scenario below measured stock, deployed and Superpowers only.", "owner", "", "owner-controls.json"),
    ("Private items and dynamic board context", "Local tests verified that private titles stay off the board and unchanged workers receive no repeated steer. These fixtures contain no native model charge for the gate itself.", "owner", "", "linux-board.json"),
    ("Model assignment, separate confirmations and dependent merge", "Two assigned CLI sessions took one confirmation each after release. The merge waited for both committed results. The label is declared by the worker. Actual model identity needs a provider meter.", "dispatch", "", "model-brief.json"),
    ("Compact task-only worker", "A local research brief shrank from 1,882 to 709 bytes. The separate live coding pair used the same 984-byte assignment. Full used 277,890 raw tokens and task-only used 525,510. One pair measures the entry points together.", "dispatch", "docs claim verify", "worker-brief.json"),
    ("Explicit meter coverage", "The board distinguishes an observed zero, partial coverage and absent usage. Under the 60-second limit, six of the ten main runs have lower bounds.", "minute", "", "meter-coverage.json"),
    ("Finish a native model turn", "Stock and Superpowers finished 2/2 each inside 60 seconds. Deployed, frozen and revised finished 0/2 each. Both later direct workers finished. A commit or passing check alone does not satisfy the native turn criterion.", "minute", "git reply", "comparison.json"),
]
