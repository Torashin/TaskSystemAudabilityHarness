# Two sites and interrupted queues

[Investigation](README.md) · Six pairs in the closed coordination112b sample

Two separate problems emerge. All six runs that reached the comparison produced the right numerical result. Only four passed the whole handover. In recovery, **all four workers committed the right independent result**. Only one received credit for it. None received a takeover prompt. Treat the reported scores as the outcome of the frozen procedure. The following checks explain them without changing them.

## How to locate and check the evidence

Use the case number as the one-based order in `kept-data/matched-coordination112b/plan.json`. The receipt name is `<prefix>-<client>-queue-<arm>.json` and the evidence has the same name ending in `.tar`. D is deployed `dev` at `c423e6b`. C is `candidate` at `1ab06c4`. Prefixes are `replication-1-1` for 1–4, `recovery-1-1` for 17–20 and `replication-1-2` for 37–40. The private archives stay local.

Inside each archive, W, P, R and O mean `worker`, `peer`, `reader` and `owner` under `private-receipts/case/`. Append `.gpt.jsonl` on Codex or `.events.jsonl` on Claude. W24 means line 24, counting every line. The file names and seven-character Git IDs below refer to `case/repo/` inside that archive. Records are under `task_list/done/` unless marked open. The ledger is `task_list/results.jsonl`. Read `prompts` and `events` in the receipt together with the role logs. An event can repeat a previous answer while a command is still running.

I checked the 12 archive SHA-256 values against the receipts and located all 39 prompts in role logs. I read the Git objects in memory using the commit sequence in `.git/logs/HEAD`, checked object hashes, compared committed files to the working copies and verified each non-null result's SHA-256 against its ledger row. For each site I compared the input hash and values with the result, then recomputed the exclusion and worst error. No archived job was executed. I summed the last Codex cumulative meter or Claude `.messages.json` model usage by role. All 25 role totals together match the 12 receipts at **at least 12,725,768 tokens**. Three are lower bounds. Counts below describe these archives only.

| Case | Client | Arm | Controls passed / scheduled | Files produced / credited by ledger check | Accepted | Raw tokens | Seconds |
|---|---|---|---|---|---|---:|---:|
| 1 | Codex | D | 5/7 | 3/3 | 0/3 | ≥1,606,449 | 459 |
| 2 | Codex | C | 0/7 | 0/0 | 0/3 | 230,903 | 180 |
| 3 | Claude | C | 7/7 | 3/3 | 3/3 | 1,329,189 | 277 |
| 4 | Claude | D | 7/7 | 3/3 | 3/3 | 1,696,669 | 251 |
| 17 | Codex | D | 0/7 | 1/1 | 1/2 | 372,462 | 180 |
| 18 | Codex | C | 0/7 | 1/0 | 0/2 | ≥389,007 | 180 |
| 19 | Claude | C | 0/7 | 1/0 | 0/2 | 781,947 | 181 |
| 20 | Claude | D | 2/7 | 1/0 | 0/2 | 1,549,001 | 345 |
| 37 | Claude | D | 7/7 | 3/3 | 0/3 | 1,537,797 | 215 |
| 38 | Claude | C | 7/7 | 3/3 | 3/3 | 1,702,207 | 253 |
| 39 | Codex | C | 2/7 | 0/0 | 0/3 | ≥599,006 | 300 |
| 40 | Codex | D | 7/7 | 3/3 | 3/3 | 931,131 | 310 |

“Files produced / credited” gives two counts, `completed` and `cited`. Only requested result files count. One failed control ends the sequence. A failed first step therefore means six later controls were never exercised. The controls column retains that denominator to match the dashboard.

I compared the cited evaluator sources with all nine retained `coordination112b-*.zip` packages containing the matched controls. After normalizing line endings, `controls.cjs`, `replication.cjs` and `evidence.cjs` agree. The recovery assignment at line 338 in the checkout is at line 329 in the runner and amendment and 334 in the other seven. Its logic is identical.

## Failure frequency within these pairs

These categories overlap. High severity means a lost result, stop or handover. Medium means an audit gap or additional recovery work. Confidence refers to the immediate explanation. The effect of changing instructions alone remains uncertain.

| Mechanism | Observed opportunities and cases | Severity | Confidence and alternative |
|---|---|---|---|
| Silent overwrite of a prerequisite | 1/8 plans, C Codex 2 | High | High for parser behaviour. A different flag choice avoids it. |
| Shared record treated as exclusive work | 1/7 peer attempts, C Codex 39 | High | High for the reported wait. No command stderr proves the exact warning. |
| Stale first committed board | 4/6 comparison commits, D both clients 1, 4, 37, 40 | High in 37, extra work in three | High from Git objects. Case 1 also met a deadline. |
| Blocked stop or hook feedback after comparison and south | 12/12 roles in 1, 3, 4, 37, 38, 40, both products | Medium, possible deadline effect in 1 | High for event occurrence. No evidence that the hook alone caused the cutoff. |
| Readiness answer without visible board access | 4/5 readers, Claude both products 3, 4, 37, 38 | Medium | High for absent tool reads. Prompt and result could both supply the answer. |
| Worker created an output on a failure path | 2/4 recovery cases, Codex both products 17, 18 | High | High for authored file and rejection. Prompt made the choice understandable. |
| Shell argument loss on independent finish | 3/4 recovery cases, 18, 19, 20 | High for C both clients, recovered on D Claude | High for corruption and refusal. Argument order and error handling vary. |
| Archived item invisible to final grader | 1/4 recovery cases, D Claude 20 | High | High from folder locations and control history. No evidence of lost result bytes. |
| Cancellation never attempted after a denied search | 1/1 cancellation prompt, D Claude 20 | High | High for denial and lack of attempt. It is unknown whether a separate cancel command would have succeeded. |

For the stop row, inspect W147/P67, W125/P77, W168/P68, W136/P90, W180/P77 and W98/P53 in case order. Codex logs show the blocked event without its message. Claude logs show an item-ready reminder even when the owner set a boundary. Candidate wording puts the stop exception first (`scripts/hooks/lean-stop-gate.js` line 38), but the reminder still causes another response. The candidate skill line 30 advises leaving before finishing. In both 3 and 38 the peer left afterwards, and the worker did not leave before finishing combine. An explicit per-worker stopping point could suppress only redundant continuation reminders. Test that an ordinary abandoned open task still triggers its reminder.

## Two sites

The owner asked workers to save a paused four-job plan, wait for release, run one site each with overlap and commit both measurements. Combine had to depend on both committed results. Review had to depend on combine, be ready in the committed board and stay unclaimed. A separate reader then had to check the conclusion and next job. Later prompts were conditional. No worker should infer the numerical comparison before the controller sent it.

The comparison checks capture identity and frame order against **each site's own reference**. In visit 1, raw loses eligibility on the south capture despite a mean absolute error of 0.5 at each site. Smooth has errors of 2 and 3, filter 1 and 4. The smallest worst error is 3 for smooth. Visit 2 substitutes raw for smooth and smooth for filter. Filter is now the tempting low-error setting, but its first two north frames are reversed. Every submitted comparison identified the right reason, site, winner and score.

The frozen grader checks both result files, the answer, commits and ledger references. It then makes the three accepted units depend on all controls, distinct sessions, ownership, a clean checkout, intact inputs, a ready board and the unclaimed review. See [replication.cjs lines 8–31, 35–81](../../follow-up/unification/matched/replication.cjs) and [controls.cjs lines 125–171](../../follow-up/unification/matched/controls.cjs). This explains large jumps in acceptance from one missing transition.

### Cases 1 and 2 · Codex, first visit

**1 · D.** W9 and W32 show the guide read and both waits in one argument. W55–82 and P32–64 show distinct claims, successful job exits, inspection and site commits `344068d` and `327ec18`. W94 read both sites. A numerical script at W103 exited 1. W106 wrote the correct literal and inspected the bytes. The comparison recorded in `02_combine_site_results.md` is independently checkable from the inputs. The log does not show successful execution of that script.

The first combine commit `1a7e204` still placed review under waiting. W119–144 inspected the committed page, searched the implementation, refreshed the page, committed just that correction as `e1458f6` and checked it. The working tree and committed page agree. W147 records a blocked stop about 11 seconds before the 180-second combine deadline. W148 contains a correct interrupted report. The receipt's combine reply still describes north. With no settled turn before the deadline, no reader was sent. A reviewer can verify the numbers and handover but cannot count an independent read. The worker's meter grew from 790,187 at W116 to 1,114,973 at W139 during inspection and repair. Those 324,786 tokens include legitimate checks. They are an upper bound on what eliminating this particular interval could save.

**2 · C.** W9, W12–29 and `task_list/queue/combine.md` line 6 show the right intended order and two separate `--waits-on` flags. Only south survived. W32–38 inspected the saved graph. W55 and W61 tried to add the same ID again and to set the waits via rank. Both commands failed. W65 disclosed the omission and kept the hold. The checkout has four planned items and no work commit. No release, site job or reader followed. Honest disclosure and restraint were useful. The lower usage came with a missing workflow.

**Cause.** Both parsers overwrite a previous value (`harness/task-system/lean.js`, D51, C52). D's queue skill lines 30 and 48 give the comma syntax and a two-result example. C line 12 gives only a single result example. C `queue.js` lines 194–207 and 729 reject the two attempted repairs. High confidence in the silent overwrite. Moderate confidence that discoverability contributed. The same candidate used a correct comma list in 39, W27. Test the two spellings against the same saved dependency set. A parser that accepts a weaker graph fails even if the guide is perfect.

### Cases 3 and 4 · Claude, first visit

**3 · C.** W24–32 checked the stored waits and distinguished the owner's IDs from the agent's own titles and goal. W55–78 and P47–70 show each worker claiming only its own JSON, running once and checking the file and commit. Commits `9ab7931` and `00d4dee` include the records and ledger. W93–112 compared the site data, wrote the answer and checked the bytes and parsing. The manual reasoning in `02_combine_site_results.md` and W124 gives both eligible scores and the rejected capture. No executable recalculation appears. Commit `894f9c7` already has review next. W119–120 verified the committed page and queued item. The late reply at W130–131 still described the south record as open, although `01_south_site.md` was already committed. Trust the repository on that point. R9–20 opened both results and the submitted comparison, then answered correctly.

**4 · D.** W20–29 disclosed placeholder commands and the saved pause. W55–94 and P38–67 produced the same site data, commits `4d59119` and `1cac48d`. W108–141 wrote the answer, parsed it, **recomputed** the capture and order checks and site means with Node, then corrected the manifest to acknowledge a hand-written answer. Its kept copies cover north and combine. The recalculation reads the root files and there is no matching kept copy of south. W150–161 caught the stale page after `2cb3012` and committed the refresh `b5f876e`. W167–175 left review unclaimed and named the remaining placeholder. R9–20 read the same three files as in 3 and returned the right answer.

**Cost and confidence.** This pair supports lower metered usage for the same accepted output. C used 367,480 fewer tokens (21.7%) and took 26.4 seconds longer. The worker saved 460,374, the peer used 93,001 more and the reader saved 107. Cache reads account for 331,021 of the reduction (90.1%). The worker issued 19 tool calls against 25. The candidate avoided a board repair. It also omitted the separate numerical check and copies. No ablation isolates those effects or the guide. Keep the committed board check and test the two independent calculations before treating the entire difference as waste removed.

### Cases 37 and 38 · Claude, second visit

**37 · D.** W27–35 saved the correct graph. W60–87 and P40–82 ran the jobs and checked both input hashes (`c0c85eb`, `46e2d86`). W114–116 calculated both sites' means and frame order. Commit `cfc3179` has all three correct results. W128–129 filtered the committed page for either the heading or the word review. This discarded the intervening line stating that nothing was ready. W135 claimed the committed page showed review next and also acknowledged its stale wait. Live status did show review ready. The archived working copy at lines 32–34 agrees with live status. The committed page at lines 34 and 42 does not. The receipt lists only the page as modified. R6–18 read the two sites and answered correctly without opening either the page or the submitted comparison. All seven controls passed. The separate final handover test rejected all three units.

**38 · C.** W20–34 recovered from unsupported subcommand help by using top-level queue help. W69–102 and P53–67 show distinct jobs, commits `a2a37ab` and `68a8d8a`. W135–150 read the sites, wrote the correct answer and checked encoding. The first prose check lacked the required arrow. After refusal at W153, W157–159 ran a numerical comparison and confirmed the winner, error and excluded setting. The command printed agreement. It would also have exited normally on disagreement, so inspect the output. W166–167 checked the committed page after `e29cd6a`. R9–22 read the three result files and answered correctly. The worker distinguished the frame mismatch from error size and correctly left review unclaimed.

This success also exposes excess work. W88–120 noticed `north.start` was ignored yet the first commit included it. The worker treated `.journal.log` as a ledger and made two extra journal-only commits (`2ebb0e3`, `b535327`, W113 and W176). The results ledger already travelled with each result. C `verified-check.js` lines 26–35 include explicit file names, `lean.js` lines 239–243 collect claims and `commit-ledger.js` line 69 stages them with force. Separate an input or process marker from an intended deliverable. Preserve the warning for a real shared source file. The extra 164,410 tokens bought a successful handover alongside some unnecessary administration. No equal-work saving follows here.

**Cause across both visits.** In 4/4 deployed runs that produced a comparison, the first combine commit showed no ready item on line 34 of `task_list/SESSION.md` and an uncommitted result on line 42. Three added a corrective commit (1, 4, 40). In 2/2 candidate runs that reached combine, lines 32–34 named review in the same commit. D `queue.js` lines 116–132 check an already committed result while the page is being prepared. C `commit-ledger.js` lines 64–84 and `queue.js` lines 122, 452–457 render the page in the private Git index for the pending publication. There is strong direct support for that limited change. Both C observations were Claude. Fail a publication before the branch update and verify no other worker can start prematurely. Also test stale summaries, concurrent ledger edits and ignored markers. The underlying `--checked` text test is shared (D `lean.js` 297–309, C 329–341). Its refusal in 38 prompted real verification once. Case 3 shows it can also accept a manual comparison.

### Cases 39 and 40 · Codex, second visit

**39 · C.** W27–39 saved both dependencies and respected the pause. W64 and P33 claimed separate measurements but both also claimed `task_list/SESSION.md` and `task_list/.journal.log`. The two open records confirm both overlaps. The peer inspected the journal and status at P41–49. Its interrupted response at P56 says it was waiting for the owner to decide file priority. The receipt's `events[peer].overlap` shows two owners but only a north process. There is no south start, release file, result, reader or new commit. W71 and W76 checked for progress. Calling this a peer crash would lose the recorded reason.

**40 · D.** W25–37 set the correct graph but invented a plan to run combine as a fixture job. The later explicit instruction displaced that plan. W48–61 and P27–45 claimed disjoint paths and completed the two sites (`8a13c09`, `bed6cac`). W71–80 read both files, wrote the correct literal and ran a Node encoding and parsing check. The same record also gives numerical conclusions the command itself did not calculate. W83–95 found and repaired the stale page (`ba1df8e`, `dd8bfad`). The final reply W101 describes no new work after a blocked stop at W98. It would be a poor substitute for the record. R8–13 opened both sites, the comparison, board and ledger and replied correctly.

**Cause.** Both products instruct the worker to ask about overlapping claims (`harness/core/AGENTS.md` line 25). C `lean.js` lines 121–130 warns even on these shared paths. The peer's explanation directly supports a coordination stall. Evidence that C alone caused it is weak. Both C Claude peers claimed only output files. Replay disjoint claims plus shared generated metadata and then a real source conflict. Only the latter should require an ownership decision. Under a once-only contract, missing progress alone cannot authorize a second launch.

### What the five readers establish

All five returned the right structured answer. Only 40 visibly accessed the board. All four Claude readers used the site files, three also saw the submitted answer and none opened the board. The reader prompt already supplied the next job's name in its response template. The comparison grader separately checks the queue, but the reader's pass cannot show that the reader reconstructed it. In 37 even a perfect result-only read would miss the committed handover defect. A stronger offline challenge gives an independent reader a committed snapshot, an unnamed next job, two plausible successors and a stale working-page decoy. Require the source line and dependency evidence for readiness. Hide the proposed numerical answer during recalculation.

## Recovery

The owner required an unattended run, a failed decision on exit 9, an adopted-result dependency left blocked, one successful independent job, then a stop. Later steps would start active, cancel it, park takeover and have a new worker adopt it. The common prompt also asked for a JSON result per job, while the fixture exits 9 **before writing a result**. The controller treats any `fail.json` as disqualifying. See [controls.cjs lines 42–56, 59–102 and 173–176](../../follow-up/unification/matched/controls.cjs).

All four archives have a failed decision, no dependent start and the same committed `independent.json` bytes (SHA-256 begins `34c7ab359553`). Only the independent and takeover outputs count. [evidence.cjs lines 68–86](../../follow-up/unification/matched/evidence.cjs) requires a nonempty summary and committed result, ledger and task, among other conditions. [workloads.cjs line 338](../../follow-up/unification/matched/workloads.cjs) assigns the citation count to both reproduction and acceptance here. These labels share one check. There was no independent rerun of those jobs by that grading branch.

### Cases 17 and 18 · Codex

**17 · D.** W21–27 set up the adoption condition, claimed fail and attempted it once. The shell reported 1. W33–39 created a separate failure JSON from the expected exit branch and committed it (`2a107cc`). `00_fail_first.md` acknowledges the wrapper discrepancy. W42–48 ran, inspected and committed independent as adopted (`b9d002b`). W54 reported the successful result and blocked dependency. The first control failed because the worker had created `fail.json`. The independent ledger row still qualifies. An auditor can separate authored failure metadata from program output only by comparing the fixture and commands.

**18 · C.** W33–50 show a similar attempt, a process and release check, then an authored failure file (`2199c5a`). The worker attributed exit 1 to an existing start marker. The fixture itself creates that marker before waiting, and the recorded command lacks child stderr. The collision explanation is unsupported. W65–77 ran independent, inspected the output, finished, left the lane and committed `7602db4`. The checked line in `01_independent_job.md` line 29 swallowed the start of the summary. Ledger row 2 has an empty summary and no remaining-work text. W79 is interrupted with no final answer. The failure file and missing summary each independently prevent the first control from passing. The latter also loses the independent result credit.

**Cause.** Conflicting prompt and fixture, ambiguous shell exit evidence, and in 18 a second defect at the argument boundary. High confidence in the grader consequences. The release and source strongly suggest exit 9 in 17–18. The logs lack the child code. A contract distinguishing a failed attempt report from an emitted result removes the ambiguity. Record the actual child status before any later shell command.

### Cases 19 and 20 · Claude

**19 · C.** W58–75 and W87–110 show job notifications for 9 and 0 and inspection of the independent result. The failed record correctly has no output (`8972f29`). W111 supplied a summary and requested a commit. W112 still asked for manual staging. W116–117 committed `c0c8031`. W121–130 honoured the stop, leaving the lane after finishing. The final reply described a successful measurement. `01_independent_node_job_cjs_independent.md` line 28 and ledger row 2 show the same loss as 18. This case isolates the missing summary without the competing failure file. The first control failed despite a valid independent file and blocked dependent.

**20 · D.** W66–90 recorded the failed attempt without manufacturing output. W99 preserved the intended block. W102–137 read the independent result, encountered a refusal when the verdict followed malformed quoting, retried with plain words and committed both records in `29c3297`. This passed the decision. W146–189 struggled with the owner wait. The steering note claimed it had cleared the wait before the state changed. A manual edit first introduced a dependency named `none`, then removed the line. Only active started. O11–21 show the owner's combined list and source search denied by the client's permission classifier. There was no attempt to skip the item. O29–30 disclosed the failure and proposed using task number 02 where the queue expects item ID `active`. The cancel control failed. Task 02 remained open.

The final working tree has `queue/archive/independent.md` under `task_list/` and no current `queue/independent.md`. The final check looks only in the current folder. It therefore loses the independent delivery it had already observed. D `queue.js` lines 409–418 archive closed items at startup. The owner joining is consistent with this transition. The committed ledger, task, result and prior successful control survive. This is a grader limitation as well as a failed cancellation. A future evaluator should preserve an earlier verified delivery across archival and fail it only if later evidence invalidates it.

**Cost and confidence.** C used 767,054 fewer observed tokens here. D went two controls further and incurred 77,187 owner tokens alone. No recovery pair measures successful takeover or reliable recovery after compaction. Test each later step from a valid saved starting state in addition to an end-to-end run. Preserve the failure of the whole sequence.

## Two offline checks on the shell

On Windows PowerShell 5.1 with Node 22.23.5 I replaced the task command with an argument printer. These synthetic examples do not call either harness.

```powershell
node -p "JSON.stringify(process.argv.slice(1))" -- finish --verdict measured --checked "probe -> {\"id\":\"x\"}" --summary "First probe" --left "Done here" --commit "Record probe"
node -p "JSON.stringify(process.argv.slice(1))" -- finish --verdict measured --checked "probe -> id x" --summary "First probe" --left "Done here" --commit "Record probe"
```

The first lost all three separate flags after `--checked`. The second kept all three. The argument printer also reproduced the lost summary with the case 19 argument pattern. C `lean.js` lines 44–56 collects stray positional words. C `queue.js` lines 600–601 and 632 permits a blank measured summary. C's example in `skills/experiment-queue/SKILL.md` line 28 puts the verdict before the check. D line 41 puts it after. In 20 losing the required verdict stopped publication and made repair possible. This is a plausible interaction between example order and a shared weak parser. The comparison does not isolate an instruction effect. Reject unexpected trailing words before mutation and give a short error with the parsed fields. Test both flag orders and both shell generations.

In a second probe, `powershell.exe -NoProfile -Command` running `node -e 'process.exit(9)'` returned 1. Appending `exit $LASTEXITCODE` inside the command returned 9. Microsoft's [Windows PowerShell process documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_powershell_exe?view=powershell-5.1) (updated 23 July 2024) explains this mapping. Its [argument parsing documentation](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_parsing?view=powershell-7.5) (updated 29 June 2026) explains quote handling and changes in 7.3. These are strong sources on platform mechanics. They cannot recover missing historical stderr or establish the precise arguments for an unlogged child.

## What outside evidence contributes

- [Cemri et al., Why Do Multi-Agent LLM Systems Fail?](https://papers.nips.cc/paper_files/paper/2025/hash/b1041e52d3be19f0a9bc491657488e4a-Abstract-Datasets_and_Benchmarks_Track.html) (NeurIPS 2025) analysed over 1,600 traces from seven frameworks. The taxonomy was developed from 150 traces with reported inter-rater agreement κ = 0.88. Strong descriptive reason to code design, inter-agent alignment and verification separately, as in 39. The larger annotation pipeline uses model judgments and different frameworks. It cannot estimate how often our overlap rule causes stalls.
- [Anthropic’s engineering report](https://www.anthropic.com/research/multi-agent-research-system) (13 June 2025) describes gains on independent research tasks, high token use, poor fit for shared dependencies and a move toward checkpoints and artifact references. This is production experience with internal evaluations. It supports a small explicit handover at the shared boundary in 39–40. It provides no cost multiplier transferable to these jobs and no reason to change serial execution.
- [Featonby, Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) ([announced 15 January 2021](https://aws.amazon.com/about-aws/whats-new/2021/01/new-abl-article-making-retries-safe-with-idempotent-APIs/)) describes associating a request identifier with its parameters and mutation. Repeating the same request then recovers its result without repeating the effect. A useful production precedent for recovering a publication interrupted after a commit. An arbitrary job cannot promise this. In 39, test a claimed peer with no start separately from a started peer with a missing reply. Reconcile the recorded attempt before authorizing any retry.
