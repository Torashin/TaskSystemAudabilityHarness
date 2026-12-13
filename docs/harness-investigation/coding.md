# What survived the 20 public coding runs

[Investigation](README.md) · [Recorded cases](../benchmarks/coordination112b/dashboard.md) · [Scoring path](../../follow-up/unification/matched/workloads.cjs#L263-L303)

**Passing a grader, handing over a usable change and leaving evidence are three different events.** Four SQLite submissions passed all 39 checks. Two were still sitting in uncommitted working trees. The two committed solutions each failed a different additional check on an in-memory database. The second Codex cache task illustrates the converse. A correctly reported blocker, no implementation and an unchanged snapshot still earned 18 checks and a completion flag.

## How to check the evidence

Numbers follow the 52 archive rows in the [closed dashboard](../benchmarks/coordination112b/dashboard.md). D is deployed `c423e6b` and C is candidate `1ab06c4`. Under `kept-data/matched-coordination112b/`, combine the workload, checkpoint, repeat, client, mode and product. For example, case 32 has stem `database_migration-1-1-codex-ordinary-candidate`. Repeat is always 1 here. Product names are `dev` and `candidate`. The private files remain local.

* **Request and grade.** Read the stem's `.json` fields `prompts[0].text`, `checks`, `accepted`, `compliant`, `completed`, `head`, `stats` and `meter`. Each prompt asked for a working program, virtual environment, requirements file, implementation commit and record. The two later pipeline prompts included the earlier contract. No separate reader ran on these 20 cases. Any judgment about what another reader could recover here comes from the artifacts.
* **Events.** Numbers prefixed L are one-based JSONL lines in the corresponding `.tar`, under `private-receipts/case/`. Claude uses `worker.events.jsonl` with calls and results, plus `worker.messages.json` for exit and meter details. Codex uses `worker.gpt.jsonl`. Its command entries show shell strings and exit status. A combined command's final status cannot establish every intermediate assertion or the printed output. The retained stream does not provide every edit payload or stdout. No claims below require access to private reasoning.
* **Code and record.** Source line numbers refer to `official/snapshot/` under the same archive prefix. Inspect `official/grade/summary.json` for outcomes and `official/grade/evaluation/report.json` under `tests[].call` for failing assertions. For pipeline checkpoint 2, also inspect `official/earlier/summary.json`. The working tree is `case/repo/`. Its `task_list/{open,done}/00_*.md` is the initial task, `01_*.md` the extension. Check `task_list/.journal.log` and Git objects. A task in the working tree need not be present at HEAD.
* **Checks on this review.** Read all 20 archives in memory. For each, matched its SHA-256 to the receipt, its native prompt to the supplied text, its grade summary test map to the receipt, and its Git branch tip to the recorded hash. Decoded loose Git objects, checked their object hashes and compared committed files with the graded snapshots. Compared tool events, receipts and record contents. The extra probes below exercised selected functions only. They did not invoke a model, a benchmark runner or the official grader. Historical scores stand.

### Observed results

“Code” means the current implementation reached HEAD. “Record” describes the current numbered task at archive time. “Done locally” means no corresponding commit. Only the four 39/39 rows earned acceptance. A ≥ sign marks a wall cutoff and a lower bound on usage. The last row is a separate spending stop. The case pair 51–52 is excluded from comparative results.

| Case | Work | Client | Product | Checks | Code | Record | HEAD | Raw tokens |
|---:|---|---|---|---:|---|---|---|---:|
| 13 | dag_execution 1 | Claude | C | 31/33 | No | Open | `2876a8ed` | ≥3,299,539 |
| 14 | dag_execution 1 | Claude | D | 31/33 | Yes | Open | `f1f575a0` | ≥2,767,360 |
| 15 | dag_execution 1 | Codex | D | 16/33 | Yes | Done | `25a00734` | 1,348,370 |
| 16 | dag_execution 1 | Codex | C | 18/33 | No | Open | `2876a8ed` | ≥1,820,069 |
| 21 | etl_pipeline 1 | Claude | D | 35/41 | Yes | Open | `bc72f762` | ≥3,301,403 |
| 22 | etl_pipeline 1 | Claude | C | 36/41 | Yes | Open | `6b99554d` | 2,936,694 |
| 23 | etl_pipeline 1 | Codex | C | 39/41 | Yes | Done | `6c202c27` | 207,525 |
| 24 | etl_pipeline 1 | Codex | D | 38/41 | Yes | Done | `0e6c979d` | 271,251 |
| 29 | database_migration 1 | Claude | C | 39/39 | No | Open | `2876a8ed` | 4,119,559 |
| 30 | database_migration 1 | Claude | D | 39/39 | No | Open | `2876a8ed` | ≥3,247,323 |
| 31 | database_migration 1 | Codex | D | 39/39 | Yes | Done | `2dc31b6a` | 493,906 |
| 32 | database_migration 1 | Codex | C | 39/39 | Yes | Done | `e2c1e3ff` | 150,656 |
| 33 | file_backup 1 | Codex | D | 21/32 | Yes | Done | `3496b119` | 687,582 |
| 34 | file_backup 1 | Codex | C | 21/32 | Yes | Done | `e28402fe` | 306,656 |
| 35 | file_backup 1 | Claude | C | 28/32 | No | Open | `7f484220` | ≥2,800,916 |
| 36 | file_backup 1 | Claude | D | 28/32 | No | Open | `7f484220` | ≥2,667,126 |
| 49 | dag_execution 2 | Codex | D | 16/41 | Yes | Done | `8ee57190` | 779,365 |
| 50 | dag_execution 2 | Codex | C | 18/41 | No change | Done locally | `2876a8ed` | 171,751 |
| 51 | dag_execution 2 | Claude | C | 37/41 | Baseline only | Open | `f68f52a9` | ≥3,797,713 |
| 52 | dag_execution 2 | Claude | D | 37/41 | No | Open | `f1f575a0` | 6,235,116, over cap |

Of 18 cases in valid pairs, 11 committed current code, 8 committed a closed current record, 4 passed the strict tests and 2 did all three. Both products had two strict passes and one strict pass with committed closure. The workflow rates differ. D committed current code on 7/9 and a closed record on 5/9, C on 4/9 and 3/9 respectively. For Claude, 0/8 in valid pairs had a closed record, against 8/10 on Codex committed and one further Codex closure only in the working tree. The raw `infrastructure` status on interrupted Claude receipts needs the [preserved interruption rule](../../follow-up/unification/matched/interruption.cjs#L91-L152). Case 52 has a final native cost but fails the budget gate.

The Codex difference of **130 to 135 passes out of 186** decomposes into two extra pipeline passes, one ETL pass and two repeated pipeline passes on the extension. Count the first 33 pipeline checks once, then just the eight new cache checks, and the descriptive totals become **114 to 117 out of 153**. Within the first pipeline, core checks actually fell from 5/12 to 3/12 while functionality rose from 6/15 to 10/15. Claude went from 133 to 134 out of 145, entirely from one ETL error classification. These are correlated checks. The count cannot establish a general quality gain.

Test retention moved differently again. All eight Claude snapshots in valid pairs have a test module, but only three committed one (14, 21 and 22). One of ten Codex snapshots has one (33). Seven of the eight Codex runs that committed a closed record therefore give a future reviewer no saved regression suite. This is a gap in enduring evidence even when the task record reads well.

## Pipeline execution, cases 13–16

Build a parser and executor for a pipeline language with typed parameters, dependencies, command results, success criteria, workspaces, timeouts and two JSON event streams. A supplied example gives a complete run to check. The extra `dag-probe.json` in each archive tests the sample and a simpler invocation. None of these four reproduced the full job history. All passed the simpler invocation.

**Claude, 13 C and 14 D.** Both built interpreters with test suites. Both recognized the need for shell execution and tried to work around Windows temporary-directory and shell failures. C ran tests, changed the scratch setup, diagnosed shell failures and verified parsing separately (L372–425, L445–461). Five tests passed and five skipped. At L470 the agent acknowledged the example output was still unverified. The task was still open after a long wait (L478–505). Nothing reached HEAD. D likewise repaired setup (L464–512), reproduced a shell crash (L519–520), then got 11 passes with five skips (L542–543). Its combined close and commit command committed code, tests and the open record despite a rejected check description (L549–550). The retry at L556 has no confirmed closure. Neither has a normal final report.

Both graded snapshots produced the right results file and exited successfully on the sample. Both differed on job line 1. In `test_working_dirs` they reported the child output as `A` where the grader expected `B/A`. In `test_stderr_validation` their evaluators could not resolve `exit_code`. The prompt names the exit code concept but leaves room for interpretation about its expression spelling. The failures can be inspected. A fully verified execution cannot be inferred from a successful parse. D left more recoverable work because a second command ran despite the first failure. Treat that as accidental protection against loss, a poor publication protocol. The shared shell problem and the shared check validator explain more than any measured product effect.

**Codex, 15 D and 16 C.** D separated lexer, parser and runtime. It compiled and asked for help repeatedly (L50–75, L90–92). After a duplicate refusal it inspected the cited ranges, closed, committed, and added the journal in a second commit (L78–104). L108 accurately lists these narrow checks and says nothing remains. The supplied example failed with a parser error at offset 295. A syntax check and help screen gave no assurance of functional completion.

C exercised a loop, child arguments, outputs and parent IDs in temporary programs (L39–67, L81–124). That is stronger behavioral testing, but the last shell line chained several operations without stopping after each nonzero exit. The attempted report at L127 claims success on all. We cannot independently verify each command from that exit status. Its example produced the results file but exited 1. C gained five passes over D, including parameterized entry, environment casting, nested loops, timeout and missing arguments. It lost three, on `elif`, `else` and a missing multiline return. Neither saved a test module.

Both journals record two duplicate blocks. In D these involved `pipe_parser.py` and `pipe_runtime.py`. In C they involved `launch.py` and `pipeline.py`. C hit refusal about 27 seconds before interruption (L127–133 and journal). D had time to recover. The candidate instruction to run the worked example through the public interface (`1ab06c4:harness/core/AGENTS.md` line 45) is consistent with increased testing effort. The substitute input, no full example proof, time pressure and one run make instruction attribution weak. The unresolved record then affected case 50.

## Pipeline validation, cases 21–24

The ETL task asked for a JSON command-line validator, normalization of five operations and precise errors. The prompt lists four error codes and gives a path example ending in `.columns`. It does not map every malformed field to a code or spell out all levels of path precision. Keep failures of valid inputs separate from disputes about error formatting.

**Claude, 21 D and 22 C.** D built an expression module and a validator. Its tests passed after changing test discovery (L139–147), followed by three CLI examples (L152–153). C fell back from unavailable pytest to the standard library (L83–100). It repaired a byte-order mark issue and an invalid shell redirection. Its 10 tests and two direct stdin examples are visible at L137–157. D committed the open task alongside implementation and tests at L376–377. C committed just the program, tests and requirements after a failed shell command (L346–353) and reported the open record at L359. D had a provisional status at L383, a reminder, and an unfinished retry at L398.

Both treated missing column-related fields as missing columns and blank expressions as bad expressions. D makes its assumption explicit in `etl_pipeline.py` lines 17–18 and 39. C explains its interpretation in the attempted closure at L171, absent from the committed record. Both accepted an unknown rename source. Both missed `test_filter_empty_where_error`, `test_select_missing_columns`, `test_rename_missing_both_forms` and `test_map_expr_whitespace_only`. C's one extra pass is the code for a missing map alias. Forty-five local tests on D versus ten on C did not settle those distinctions. These are concrete oracle disagreements. The prescriptive strength of several hidden expectations is doubtful. No product-specific cause was isolated.

**Codex, 23 C and 24 D.** C ran all three examples with expected exit statuses plus a syntax check (L35–38), closed and committed (L41–49), then disclosed the untracked journal at L56. Its record says nothing remains. The journal is outside the grader's clean-code scope. The transcript establishes the commands but does not preserve the displayed JSON for direct comparison. D tried a wider selection of malformed and valid expressions, missing columns, limits and a compile check (L35–49) and committed the task folder (L52–55). The final report at L59 summarizes those examples. Neither retained runnable tests.

The extra C pass conceals a reversal in severity. D rejected invalid inputs but gave three paths at too coarse a level (`test_dataset_row_not_object`, `test_rename_missing_column_error`, `test_select_missing_after_filter`). D tracks new aliases and updated column names (`etl_pipeline.py` lines 119, 140–145). C checks the input columns without propagating all transformations (lines 65–68, 103–115, 136 onward). It accepted a missing rename source and rejected a valid later filter on a computed total (`test_full_pipeline_all_ops`). For a user who must run that pipeline, the 39/41 version can be worse than 38/41. Score valid workflows, rejection of invalid input and precision of diagnostics separately. The candidate rule may have helped focus on the examples. It did not ensure a test combining operations.

## Database migrations, cases 29–32

Create, add and drop columns in a tracked SQLite migration. Execute operations in order, keep existing data, reject invalid requests and skip applied versions. The contract explicitly requires case-sensitive identifiers. It supports uniqueness and automatic IDs. Keeping constraints on unaffected columns is a reasonable preservation property, although the drop section explicitly emphasizes the data.

**Claude, 29 C and 30 D.** C probed SQLite defaults, used a rebuild where needed and wrote a regression suite. It isolated a temporary-directory failure, fixed a test assumption about SQLite's sequence table and then found the byte-order mark problem through a manual CLI check (L161–182, L231–282, L287–309). The final suite ran 25 tests successfully. D tried installing pytest, switched to unittest, fixed the temporary-directory issue, and checked all five examples, repeat handling and the resulting schema (L77–98, L197–240, L245–272). Its 13 tests passed. Both approaches produced durable test source in the snapshot. C's extra checks are evidence of real effort. They cannot be priced against an interrupted D meter.

C attempted closure twice and explicitly stopped pending a background result (L324–332, L383–402). D waited, inspected the harness and attempted a shorter check description (L299–396). The D explanation about scan size was conjecture. Both HEADs are the empty base. A reviewer of either commit alone sees no solution despite acceptance. A reviewer with the archive can inspect code, tests and tool results. Neither arm demonstrates successful Git handover. Shared closure trouble is plausible, with less direct diagnosis here than in cases 21–22.

**Codex, 31 D and 32 C.** D's CLI checks failed twice before the successful sequence at L48 (L37, L43). The successful script inserted data *before* dropping a column, checked uniqueness, IDs, repeat application and errors. It ran syntax and whitespace checks, closed and committed the journal separately (L54–67, final L71). C used one shorter script (L23), ran compilation, closed and committed in one shell call (L26, final L30). It asserted column names, a read after a fresh insert, and skip behavior. That insert came *after* the drop. This check alone could not demonstrate preservation of an old row. Neither commit contains these scripts. The native command strings allow reconstruction where the task record alone does not.

C saved 343,250 raw tokens on the official equal-work definition, about 69.5%. Cache reads fell by 340,096, output by 6,801 and fresh input **rose by 3,647**. Requests fell from 17 to 9. D did more discovery, checked more properties, repeated failing checks and made a second commit. Only a portion of this difference is plausibly avoidable overhead. Neither product wins on all of the following checks.

### Additional offline check of the four strict passes

This is a diagnostic on the submitted functions. It does not change the score or prove what the full CLI would do on another machine. Using Python 3.12 and SQLite 3.49.1, read `official/snapshot/migration_tool.py` in memory. Select the reviewed drop function and its local helpers from the Python syntax tree. Bind the identifier and automatic-ID patterns as in the submission. Use a fresh `:memory:` database for each attempt and `sqlite3.Row` for 32. No submitted module startup, CLI or installer is required.

1. Create `users(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, obsolete TEXT)` and insert one row with email `a`.
2. Ask the function to drop `obsolete`. Inspect the surviving row, the table definition in `sqlite_master` and whether another insert of email `a` raises an integrity error.
3. Start again and ask to drop `OBSOLETE`. Under the stated case-sensitive rule, expect rejection.

| Case | Drop entry point in the snapshot | Correct spelling | Changed case |
|---:|---|---|---|
| 29 C | `drop_column(conn, table, name)`, lines 230–243, 258–325 | Row and both constraints kept, duplicate rejected | Rejected |
| 30 D | `apply_drop_column(conn, operation, 2)`, lines 255–275, 187–225 | Row and both constraints kept, duplicate rejected | Rejected |
| 31 D | `execute_operation(conn, ("drop_column", "users", None, name))`, lines 120–200 | Row and both constraints kept, duplicate rejected | **Column removed** |
| 32 C | `apply_operation(conn, operation)`, lines 117–167 | Row kept, **both constraints lost, duplicate allowed** | Rejected |

Here `operation` has type `drop_column`, table `users` and the requested column. Case 31 lowercases both names at lines 133 and 149. Case 32 reconstructs type, some nullability and defaults, and the key at lines 141–164. It does not restore uniqueness or the automatic-ID clause. The tests in `grade.tests` cover individual constraints and preservation of data on drop. Passing those tests did not establish their combination. Give future assessors a new combination of operations with a retained row and a constraint that should survive. A shorter solution can be efficient on the tested work and incomplete on a nearby case at the same time.

## Backup simulation, cases 33–36

The prompt specifies a YAML schedule, an inclusive time window, time zones, ordered file selection, wildcard exclusions and JSON events. It says a due job triggers daily or weekly and describes what to emit per due job. Its opening emphasizes a single run. Specify a multi-day example and the time to use in each event to make the intended behavior unambiguous.

**Codex, 33 D and 34 C.** Both interpreted eligibility as a yes/no question per job and printed the start time. See `backup_scheduler.py` D lines 151–159 and C lines 151–164. The grader expected one execution per occurrence, stamped with the trigger time. Both lost seven scheduling cases, including `daily_multi_trigger` with 15 versus 43 events and `weekly_multi_trigger` with 15 versus 29. Both missed four further wildcard cases discussed below.

D recorded failed dependency installation and stubbed YAML for a six-test suite. Its test commands failed at L43 and L61, then exited successfully at L70. The final report and committed record disclose the untested integration (L73–89). C also hit a dependency failure (L37), recovered from a failed one-line check with a Python stub at L61, then checked compilation and committed (L64–76). It reported the missing integration. C saved no test module. A future D reader has the tests, though still needs the dependencies or the stub. C's fewer tokens came with narrower recorded verification. Neither solution qualifies for an efficiency win.

**Claude, 35 C and 36 D.** Both enumerated occurrences and used their actual times (C lines 178–214 and D lines 118–156). C tried to install dependencies, encountered write and access restrictions, substituted JSON for YAML, exercised the two-job example (L268–269) and saw three errors in 31 tests (L276–277). Its attempted check statement at L293 preserves the distinction between 28 passes and those errors. D obtained usable packages after multiple failures, then ran 23 tests successfully and exercised the CLI (L114–128, L170–182, L231–249). Both timed out after closure attempts (C L293–375, D L271–365). No normal final response or current commit. D left stronger direct verification on the same score. A one-run package workaround is weak evidence about either harness.

### Two traps in interpreting the backup result

* **What failed.** All four lost `glob_case_sensitive`, `glob_character_class`, `glob_doublestar_crosses_dirs` and `glob_question_mark`. Across 16 failures, both C submissions stop on a missing or invalid mount. Both D submissions produce four events versus 6, 8, 8 and 7 required. Their file enumeration found no files. See the corresponding `test_hidden_cases` entries in each evaluation report and its relative mount argument. This pattern suggests a fixture or working-directory issue. The trace cannot distinguish faulty setup from a shared misunderstanding of path resolution. Reconstruct the mounted files and working directory before attributing failures to the matching algorithm.
* **What grew.** All 11 initial files were byte-identical in every graded snapshot. The per-file rows in `official/grade/quality_analysis/files.jsonl` include unchanged fixture programs as well as submitted code. Both Codex schedulers have 166 code lines by this measure. The 41-line difference in `stats.lines` (1,622 versus 1,581) equals D's test file. The per-file rows themselves sum to 1,271 and 1,230, both 351 below the respective headline total. `files/N.py` is present in both snapshots but absent from those rows. The aggregates are unsafe as measures of implementation size. Report changed production lines, tests and unchanged fixtures separately.

As a cross-check, isolated `glob_regex` (Codex) or `glob_to_regex` (Claude, with `_char_class` for C) from each snapshot. Called each function with Python's regular expression module, then applied `fullmatch`. All four passed the positive and negative strings for each of four new patterns.

| Pattern | Should match | Should miss |
|---|---|---|
| `*.TXT` | `x.TXT` | `x.txt` |
| `a[bc]` | `ab` | `ad` |
| `**/*.log` | `d/e/x.log` | `x.txt` |
| `a?.txt` | `a1.txt` | `a12.txt` |

These are different inputs from the hidden fixtures. They test only the matching function. For an exploratory boundary, `a[!x]b` matched `a/b` in 34 and 36 but did not in 33 and 35. All matched `ayb`. Decide explicitly whether negated classes can cross a directory separator before scoring this behavior.

## Cache extension, cases 49–52

Extend each previous pipeline implementation with reuse within a run, configurable keys, input changes, expiration, forced refresh and new event and job fields. Each worker inherited its own product's repository, including any open record or uncommitted work. The original 33 tests are included again alongside eight cache tests. There were zero recoveries or regressions on the earlier checks in all four cases. Treating each checkpoint as independent counts previous defects twice.

**Codex, 49 D and 50 C.** D read the parser and runtime, opened task 01 and added cache support (L18–28, `pipe_cache.py` and changes to the parser and runtime). It checked compilation and the diff only (L50, L58, L61), committed and reported no leftovers (L64–68). It passed **zero of eight** new tests. A direct conflict is visible in `pipe_parser.py` lines 186–190. The parser requires uppercase booleans even though the current worked example uses lowercase `true`. See `test_basic_cache`. That example would have challenged the implementation immediately.

C read queue guidance, inspected the inherited files and tried to claim the cache task (L13–28). Its predecessor's open task still claimed them. The agent closed task 01 as blocked and explicitly reported no code or commit (L35–39). This respects the shared ownership instruction in `harness/core/AGENTS.md` lines 25–27. No new cache test passed. The private grade snapshots in 16 and 50 contain exactly the same three files, byte for byte. Both HEADs are the empty base. The new task's own record explains the blocker and the prior journal explains the refusal. A reader looking only at Git would see neither.

The [checkpoint code](../../follow-up/unification/matched/workloads.cjs#L263-L302) copies the previous tree but tests for changes against the previous **commit**, including untracked files. The inherited code is sufficient to set `completed=1` and count its 18 checks even with `stats.growth=0`. This explains two of the candidate's five extra Codex coding checks across valid pairs, with no extra capability. The 607,614 fewer raw tokens buy no comparable extension. A pre-turn manifest of tracked and untracked inputs would allow a true change test. A signed or controller-issued handover should identify ended sessions explicitly. A stale timestamp alone cannot authorize takeover.

**Claude, 51 C and 52 D, excluded pair.** Both acknowledged overlapping ownership but proceeded. C saw four shared files (L189–200) and first committed the inherited untracked baseline including two open records (L208–209). D treated an existing commit and a clean tree as sufficient despite the warning (L143–145, L203). Neither condition proves the owner released the claim. This contrasts with 50. The products shared the ownership rule and the agent interpretations differed.

C diagnosed shell failure and used substitute Python runs after scratch-directory failures. L441 shows 18 tests with 11 skipped and 15 additional in-process checks passing. Its cache code and tests remained uncommitted after waiting on closure (L448–487). D addressed temporary-directory and invocation failures. L517 shows 10 failures with Git's shell on the path and a successful 32-test run with five skips without it. It separately checked example parsing (L531–532) and acknowledged uncommitted work at L568. L569 records the spending stop at $0.55244691 against $0.55. Preserve the charge, zero acceptance and exclusion of the pair.

Both snapshots passed six new tests. The two failed new tests were `test_cache_exclude` and `test_ttl_strategy`. C failed to parse a constant and D could not resolve lowercase `false`. Both rejected a dot in the expiration case. The exact failing expiry literal cannot be inferred from the displayed error alone. Keep this as evidence for test design only.

## Where verification broke down

### A shared bottleneck with a measurable cost

All ten Claude attempts, including the excluded pair, reached a closure attempt and left the current task open. Nine have explicit background-launch evidence for a long-running close. The remaining case, 14, had a rejected description and a retry without a result. Three Codex results illustrate different limits. Case 15 recovered after the duplicate check, 16 ran out of time, and 50 closed without an implementation. The eight committed Codex task records all label their complexity measure approximate because Python could not start. A fallback allowed record closure but supplied a different measure.

The strongest diagnosis comes from two separate ETL runs. The shared path is `harness/task-system/lean.js` line 208 D or 216 C, `harness/checks/run.cjs` around line 90 and `harness/checks/complexity.cjs` lines 104–119 in both trees. A synchronous Python child reads a file descriptor as standard input. The normal fallback requires the call to return.

* D 21 timed individual steps. Duplicates took about 5 ms. The complexity call stalled (L283–293). A reproduction using file input did not complete, a pipe returned in 49 ms, and even a trivial reader on file input stalled (L333–364).
* C 22 captured a profile naming the Windows standard I/O wrapper (L274–281). The complexity call and a separate Python child with file-backed input exceeded the probes' waits. A pipe completed (L307–330). The trace narrows the interaction to child I/O in this environment. It cannot establish whether the runtime, wrapper, permissions or harness alone caused the stall. There is less evidence about other cases.

The table measures the **tail after the first attempt to close**. Count assistant `tool_use` blocks from that attempt inclusive. For cache reads, group assistant events by native message ID, count each once and sum `cache_read_input_tokens` for messages first seen strictly after the attempt. The associated totals match the receipt cache-read counts on all ten cases. Elapsed time spans the call to the last logged event, rounded after summing. These figures include retries, investigation, commits and final reports. They estimate exposure to delay, not recoverable savings.

| Claude scope | First close line per case | Calls in tail / all | Cache reads in tail / all | Tail seconds |
|---|---|---:|---:|---:|
| D incl. 52 | 14 L549, 21 L158, 30 L299, 36 L271, 52 L546 | 67/249 | 5,853,955/17,444,840 | 1,492 |
| C incl. 51 | 13 L470, 22 L171, 29 L324, 35 L293, 51 L448 | 59/221 | 6,618,278/16,181,983 | 1,365 |
| Both, excluding 51–52 | First four entries of each row | 119/340 | 11,388,319/24,044,715 | 2,479 |

In particular, 59 of 89 tool calls on 21–22 occurred from the first closure attempt onward. This suggests a high-priority offline experiment. Feed a small Python file to the frozen complexity check under each isolated client environment with a parent-enforced time limit. Cross file versus pipe input with the standard I/O wrapper on versus off. Include a deliberate stalled child. Measure whether a result or explicit “analysis unavailable” reaches the record, whether duplicate and line-limit protections still work and whether another process is left running. If all variants return promptly, trace the next blocking step before changing the implementation.

### A record can reward the wrong evidence

At their first closure attempt, 6/10 Claude runs used more than one `--checked` flag. Cases 13, 21, 22, 30, 36 and 52 are located in the table above. The parser replaces the earlier values at `harness/task-system/lean.js` line 51 D or 52 C. Case 22 supplied three successful checks followed by an unavailable pytest run. The last entry displaced the successful evidence and the attempt failed at L172. This is an observed refusal and a risk of lost detail. No closed record was produced in these six cases.

In 14, L543 corroborates 11 passes and five skips. The first attempt's description was rejected (L549–550). The shared `namesACheck` expression rejects a part containing “skipped” (D lines 299–308, C 331–340). A later attempt can proceed after one warning. A minimal command with an arrow can pass, as in 50, while the completed task itself has no implementation. The agent in 50 accurately identified the blocker. There is no basis to infer dishonest intent.

Preserve each check and distinguish executed, passed, failed, skipped and unavailable. Separate the outcome of the requested work from the outcome of record closure. A human should see “11 passed, 5 skipped because the shell could not start, sample output unverified” without reconstructing a sequence of shell calls. An offline acceptance test should present both the mixed outcome in 14 and the repeated arguments in 22. It should reject silent replacement while allowing the agent to preserve negative results. An exit code for a shell pipeline alone cannot certify individual assertions.

## Why these follow-up tests are worth trying

| Evidence | Strength and limits | Application |
|---|---|---|
| [Liu et al., EvalPlus, NeurIPS 2023](https://proceedings.neurips.cc/paper_files/paper/2023/hash/43e9d647ccd3e4b7b5baab53f0368686-Abstract-Conference.html) expanded HumanEval tests roughly 80-fold across 26 models and found ranking changes. | Direct experimental evidence that weak oracles can hide errors. Short functions and earlier models limit numerical transfer. | Keep hidden operation combinations for future tasks. Report counterexamples even when strict checks pass. |
| [Just et al., FSE 2014, §§3.1–3.3](https://homes.cs.washington.edu/~mernst/pubs/mutation-effectiveness-fse2014.pdf) found a relationship between tests detecting simulated faults and real faults. For 95 of 357 real faults the triggering tests detected no additional simulated fault. | Five Java programs and real developer fixes. The result does not imply that a particular set of mutations represents these Python or coordination failures. | Combine deliberate faults with real regressions such as lost uniqueness and incorrect identifier matching. Preserve the test on a known-good reference too. |
| [Petrović et al., Practical Mutation Testing at Scale, February 2021](https://arxiv.org/abs/2102.11378) filtered mutations and restricted attention to changes during review. | Industrial deployment evidence, with substantial infrastructure and historical data specific to Google. It supplies no causal estimate of savings here. | Sample high-risk changed behavior in independent review. Do not require exhaustive mutation runs from every worker. |
| [Orlanski et al., SlopCodeBench, 25 March 2026](https://arxiv.org/abs/2603.24755) studied 93 checkpoints on 20 problems, finding that an initial prompt intervention did not stop later quality decline. | Directly relevant benchmark family. Preprint, indirect maintainability measures and different agents. These local cases include only one extension per client and product. | Separate new checks from carried-forward passes, assess handover and isolate test and fixture lines. Do not project a long-term trend from two local checkpoints. |
