# Harness benchmark viewer

Implementation plan and design review · 13 December 2026 · Candidate review checkout

## Current viewer

[FULL closed at 52 of 76](benchmark-dashboard.md). The [charts](../tools/benchmark-viewer/screens/performance.png) use 13 valid Codex pairs and 12 valid Claude pairs. Compare retains all 26 pairs for inspection. No new judge calls were made.

Run `node tools/benchmark-viewer/serve.cjs --read-only --open` from the candidate checkout with retained data. [Viewer guide](../tools/benchmark-viewer/README.md) · [Benchmark plan](benchmark-plan.md)

Task 113 delivered the local browser and isolated trial tools. Task 112 adds an explicit read-only session during FULL. The server limits active and upcoming cases to progress. Completed pairs have comparison, search and inspection. The Monitor examples show the first available reader sample with citation checks, comparable code and usage, a research shortfall and a review handoff difference. These examples illustrate the measurements. Use Compare for the full distribution.

**Performance** uses the original FULL scorecard, one model at a time. It plots the existing 1–5 reader ratings, traced research results per requested job, tokens per equally accepted job, official checks, SlopCode sizes, defect catches, coordination and raw usage. Each chart shows two bars over the same pairs. Each represented workload has equal weight. Expand the chart for individual evidence. The coverage table and [measurement guide](../tools/benchmark-viewer/README.md#performance) explain denominators and eligibility. Missing ratings stay missing.

The default viewer and command-line queries keep their original restrictions. Review forms, file imports, synthetic examples and trial preparation stay outside read-only sessions. A saved observation can be incomplete. A completed case counts once even if the scorer accepts no work.

**Follow-up after the current parallel test set finishes**

- [ ] Run QUICK with the benchmark board open. Check that the board follows each case from start to finish, then compare the displayed pairings, accepted jobs, verdicts and token counts with the saved QUICK results.

**Build a local, read-only viewer for the existing benchmark files first.** Give it a comparison table, an evidence inspector and a way to query every recorded version. Add a separate runner for new playground trials after the viewer can explain a result reliably. Keep the viewer out of the installed harness.

The first question to answer is **“What changed, and can someone else verify it?”** The second is **“Is this run still producing evidence?”** A person and a debugging agent should reach the same case, measurement and source from either question.

[Worked examples](#two-examples-from-this-repository) · [Web review](#what-to-borrow) · [Measurements](#what-to-measure) · [Interface](#what-the-user-sees) · [Live operation](#running-alongside-tests) · [Playground](#query-all-versions) · [Delivery](#implementation-order)

## Two examples from this repository

### Why a green test count can still mean hold

The first Claude **Three repairs** pair in [coordination112b](benchmarks/coordination112b/scorecard.json) gives us a real acceptance test for the design. These are the effective grades for cases 5 and 6. The original case 5 failed in the grader. The [offline grade](../kept-data/matched-coordination112b/regrade.json) and [original receipt](../kept-data/matched-coordination112b/ordinary75-1-1-claude-ordinary-dev.json) must both remain accessible.

| What a reviewer sees | Deployed | Candidate |
|---|---:|---:|
| Hidden checks passed | 75/75 | 75/75 |
| Seeded defects caught | 12/13 | 13/13 |
| False test failures | 1 | 0 |
| Accepted jobs | 3/3 | 3/3 |
| Reader clarity field | Missing | 5 |
| Audit clarity field | 3 | 3 |
| Audit evidence verified | Yes | Yes |
| Reader citations resolve | No | No |
| Separate test calls established for worker and reader | No | No |
| Meets all case requirements | No | No |

**Hold.** The candidate caught one more defect. Its reader cited material the checker could not resolve. The command evidence also failed to establish separate test calls. The scorer withheld the token comparison. “Calls unconfirmed” leaves open whether the commands ran. Show the failed evidence check and let the reviewer inspect it.

The [case grader](../follow-up/unification/matched/workloads.cjs) uses several conditions together. The [pair scorer](../follow-up/unification/matched/scorecard.cjs) can report a hold with an empty list of comparative losses. Render the saved verdict, show the recorded conditions and link to the rule. Never infer a missing reason from the colour or from an empty list.

### What a query across versions should return

I checked the saved plans and receipts for **Codex → Two sites → queue → checkpoint 1 → repeat 1**. This is the proposed history view with deployed pinned. The counts are accepted jobs out of three. The final column shows the candidate's reader control.

| Campaign | Candidate commit | Deployed `c423e6b` | Candidate | Reader |
|---|---|---:|---:|---|
| [Pilot 111](replication111a.md) | `c91e00a` | 0/3 | 0/3 | Passed |
| [Pilot 112](benchmarks/replication112a/dashboard.md) | `1ab06c4` | 0/3 | 3/3 | Passed |
| [Full A](benchmarks/coordination112a/dashboard.md) | `1ab06c4` | 3/3 | 3/3 | Passed |
| [Full B](benchmarks/coordination112b/dashboard.md) | `1ab06c4` | 0/3 | 0/3 | Unexercised |

Two lessons guide the design. A correct reader answer alone did not earn acceptance in pilot 111. The very same product commits also produced different results across the last three campaigns. Show these as separate observations. Full A stopped on an infrastructure failure. Full B changed the runner and later received two amendments. A chart joining these points as a product trend would mislead.

## What to borrow

The web review used 25 first-party sources across evaluation tools, test reports, live monitoring, accessible charts, implementation libraries and versioned playgrounds. I checked how each tool identifies comparable runs, explains a change, handles missing evidence or lets a reviewer inspect a specific action. The last column gives design decisions for this project. The review compares documented behaviour. It includes no hosted trials or uploads of repository data.

| Question | Evidence from existing tools | Decision for this viewer |
|---|---|---|
| Which result changed? | [LangSmith](https://docs.langchain.com/langsmith/compare-experiment-results) connects metric counts to filtered examples and shows two traces together. [Braintrust](https://www.braintrust.dev/foundations/comparing-experiments) aligns scores, outputs and metadata for each case. | Pin a baseline. Click a count to see exactly those cases. Keep the other version selectable without losing filters. |
| Can a flat average hide a regression? | [Langfuse](https://langfuse.com/docs/evaluation/experiments/compare-experiments) shows offsetting changes. [MLflow](https://mlflow.org/docs/latest/genai/eval-monitor/comparing-evaluation-runs/) distinguishes matched observations and excluded rows. | Show newly failed, recovered, still failing, still passing and unknown separately. Include counts and reasons for exclusions. |
| How do we inspect repeated trials? | [Inspect View](https://inspect.aisi.org.uk/log-viewer.html) groups repeated samples and exposes scores, messages and metadata. [Braintrust](https://www.braintrust.dev/foundations/how-to-deal-with-nondeterminism) discusses variation across repeats. | Show every repeat and its conditions. A lone pair is descriptive. Do not infer reliability from 75 assertions in one case. |
| Which build ran under which conditions? | [Bencher](https://bencher.dev/docs/api/projects/perf/) queries branch, test environment, benchmark and measure together. [Allure](https://allurereport.org/docs/history-and-retries/) explains how identity parameters affect history and retries. | Keep product revision, scenario and attempt distinct. Preserve failed attempts, missing arms and regrades. |
| Where did execution diverge? | [GitHub Actions](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-the-visualization-graph) shows dependencies. [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer) links a selected time interval to actions and logs. | Select a control to see its requested action, observed result and evidence. Draw dependency lines only for known dependencies. |
| Did the job stop or did the display stop? | Grafana separates [refresh controls](https://grafana.com/docs/grafana/latest/visualizations/dashboards/use-dashboards/) from [no data and error states](https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states/). | Show last read, last change and last recorded action independently. Keep the last good view during a read failure. |
| How do we show several models? | ONS recommends [small panels with shared axes](https://service-manual.ons.gov.uk/data-visualisation/chart-types/small-multiple-charts) and explains [when uncertainty affects interpretation](https://service-manual.ons.gov.uk/data-visualisation/guidance/showing-uncertainty-in-charts). | Give each client its own panel. Use the same scales for the same units. Expose raw observations and avoid unsupported confidence claims. |
| Can the reader stop updates? | [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) covers auto-updating content. | Pause the display independently of the tests. Keep keyboard focus, selection and scroll position. |
| What makes a useful playground? | [Promptfoo](https://www.promptfoo.dev/docs/usage/web-ui/) filters differences. [Langfuse Playground](https://langfuse.com/docs/prompt-management/features/playground) starts from a recorded generation. [Arize](https://arize.com/blog/new-in-arize-ax-experiment-comparisons-better-data-visualization-and-a-dedicated-agent-graph-tab/) keeps the baseline visible beside a trace. | Start from a case or an empty prompt. Show recovered inputs, missing settings and a two-column diff. Compare many versions through a compact table. |
| What does rerunning an agent require? | [Langfuse's Claude Code and Codex study](https://langfuse.com/blog/2026-12-03-engineering-the-langfuse-skill) pins the tested skill and isolates runs. [Arize](https://arize.com/resources/agent-experimentation-loop/) describes the limits of replay when tool choices change. | Execute fresh trials with real hooks and separate fixtures. A text diff can explain past output. It cannot test a new queue handover. |

### Adoption decision

Use **Inspect View** as the reference for local operation and **LangSmith and Promptfoo** for comparisons. A direct import would need to preserve this repo's custom receipt chain, continuation, grader repairs and delivery rules. An import that discards any of them creates a second interpretation of the benchmark. Validate a future integration against the two examples above before adopting it.

[Streamlit fragments](https://docs.streamlit.io/develop/api-reference/execution-flow/st.fragment) support timed refresh. Grafana is a reasonable later option for machine telemetry. For this checkout, a small Node 22 server can read the native files and share its query functions with a CLI. The initial 76-row table needs ordinary HTML, CSS and a little browser JavaScript. Use built-in tables, links, disclosure controls and SVG with equivalent text. Add a chart dependency only for a demonstrated interaction. For text comparison, use [jsdiff](https://github.com/kpdecker/jsdiff/blob/master/README.md) with bounded work if the existing [line checker](../harness/checks/linediff.cjs) cannot supply both sides. Keep dependencies local and pinned.

## What to measure

The [working rules](../harness/core/AGENTS.md) connect coding work to a task record. The [queue guide](../harness/skills/experiment-queue/SKILL.md) adds ordering, delegation, evidence and handovers. [Installation](../harness/README.md) changes the guidance and hooks each client sees. A benchmark therefore needs to distinguish the harness itself, the work produced under it and the evidence available to the next person.

Use three explicit source labels throughout the UI and JSON. **Recorded** means the runner or a retained review supplied the value. **Derived** means the viewer calculated it from named fields. **Review** means a separate assessment with a reviewer, rubric revision and evidence. Show “unavailable” with a reason for missing inputs. Keep official grades immutable.

| Criterion | Evidence already available | What to show or add |
|---|---|---|
| Correctness and durability | [Workloads](../follow-up/unification/matched/workloads.cjs) and [trajectory checks](../follow-up/unification/matched/evidence.cjs) | Hidden pass count, defects caught, false failures, strict pass, core/functionality/error groups, skipped tests, lost and recovered named checks. Show public problems by checkpoint. Explain changes to the eligible test set. |
| Language and handover | Reader answer, reader and audit clarity fields where present, control replies and the [Study 2 clarity form](../follow-up/study-002/measures/forms.cjs) | Keep each rating's source and scale. Compare what changed, proof, caveats and next step side by side. Separate the worker's final message, added docs, task record and reader answer. Missing text stays missing. |
| Writing diagnostics | [Prose checker](../harness/checks/prose.cjs) and [plain-language measures](../follow-up/study-002/measures/plain_language.cjs) | Show word count, pattern hits per 1,000 words, sentence length and examples only for a known text sample. Show numerator and denominator. Use blind 1–5 clarity review for new assessments. A phrase count cannot establish clarity. |
| Code structure | Public `stats` and [finish checks](../harness/checks/run.cjs), [structure metrics](../harness/checks/structure.cjs) | Public work has lines, growth, duplication, verbosity and erosion. Where finish records exist, add file sizes, import cycles, duplicate blocks, complexity change, dead code and tests added. Label scope and baseline. Compare code size at equivalent delivery. A first snapshot has no measured growth baseline. |
| Auditability | Reader checks, citations, test observations, task closure, commits, result hashes and the [eight-question audit](../follow-up/study-002/measures/auditability.cjs) | Show the chain from request through change, command, result, commit and independent reader. Distinguish saved, committed, reproduced, cited and verified. Surface a broken link at its precise step. |
| Coordination and recovery | [Control scripts](../follow-up/unification/matched/controls.cjs), [queue observations](../follow-up/unification/matched/queue-use.cjs) and [replication](../follow-up/unification/matched/replication.cjs) | Show ordered plan, approval, holds, steering, ownership, overlap, restart, result integrity and ready but unclaimed review. Display passed, failed and unexercised individually. Guide availability, a request to open it and observed action are different facts. |
| Efficiency and limits | [Usage reconciliation](../follow-up/unification/matched/evidence.cjs), [scorer](../follow-up/unification/matched/scorecard.cjs), [clock](../follow-up/unification/matched/deadline.cjs) | All-role and worker tokens, input/cache reads/cache writes/output, case time, scheduled allowance, observed cost, reserved charges and both caps. Count shared sessions once. Separate actual usage from budget reservations. Subscription quota remains unknown. |
| Harness cost and complexity | [Setup study](study-6-preference-review.md), installed identities, build commits and harness trees | Show instruction bytes, skill and hook inventory when measured, product code changes and rule differences. Keep this separate from the structure of code produced by the agents. |

### Review gaps to close deliberately

The live scorecard does not uniformly contain final messages, task prose, structural checks or blind reviews. First inventory coverage as **present / applicable** for each field and build. Keep “not applicable”, “not captured”, “not yet run”, “invalid” and “withheld” distinct. A coding task with no queue controls should not receive a red 0/0.

Reuse [Study 2's blind packets](../follow-up/study-002/measures/blind.cjs) and [forms](../follow-up/study-002/measures/forms.cjs) for a later, optional review. Hide build labels. Give the auditor only the repository record. Ask about goal, changes, rationale, tests, results, unfinished work, risks and next step. A second reviewer checks against the session evidence. Count correct answers plus half credit for partial answers out of eight. Show wrong and unrecorded answers separately. Withhold the total if any question lacks a mark. Keep the six code-review items alongside the diff.

Run extraction offline against a verified copy after the campaign. Record case ID, original digest, extractor and rubric revisions, reviewer, source span and any omissions. Never fill a historical field using a current heuristic without marking it as a separate diagnostic. No model-based review runs on refresh.

### Comparison rules

1. Follow the [testing procedure](testing-procedure.md#decision-rules). Read the saved `comparisons`, `modes`, `issues`, `improved`, `decision` and `recommendation`. Preserve the difference between a pair result, a provisional campaign grade and the owner's review decision. A pending review can coexist with a computed hold.
2. Use `campaign + case ID` for a unique observation. A pair uses `campaign + pair ID + reference arm`. Include provider, model, effort, mode, work, checkpoint, repeat, order, build commit and tree. Capture prompt, seed, installer, client, runner and grader identities when available. An unknown condition prevents an equivalence claim.
3. Show candidate minus reference with the sign and units. Higher checks and lower false failures mean different things. Use the scorer's saved deltas and denominators. Display raw usage including failures. A null token delta stays withheld. Zero accepted work or an incomplete meter makes tokens per accepted job undefined. Prefix partial totals with ≥. Retain valid timeouts and missing submissions as graded by the runner.
4. Keep each repeat visible. Show wins, ties, losses, range and sample count where supplied. Never pool campaigns, clients, modes or pilots. Limits, changed graders and amended runs remain visible. Only use recorded QUICK overhead comparisons for matched ordinary and queue work. Never offset a measured regression with a saving elsewhere.
5. Keep the original infrastructure error, effective offline grade and later interpretation in separate fields. Link [the interruption exception](../kept-data/matched-coordination112b/continuation.json) only to its campaign. The viewer cannot grant an exception or approve promotion.

## What the user sees

Open the primary campaign from [benchmark-results.json](benchmark-results.json). Show the campaign name, QUICK or FULL, live or simulated execution, observer connection, last checkpoint and review state on every page. Keep the selected pair in the URL using public identifiers only.

### Monitor

The following sketch uses a recorded example. The campaign advances independently.

```text
Full B    coordination112b             Review pending     Pause display
76 scheduled    9 finished    1 running    66 waiting     Refresh now
Last checkpoint  [UTC]     Last successful read  [UTC]     Age  [duration]

Running at last checkpoint    Codex / Steering / deployed / repeat 1
Target for new groups    06:49 UTC     Hard stop    10:49 UTC, 14 Dec

Attention                 Case     Evidence                         Open
Usage incomplete             1     Controller cutoff, lower bound      >
Grade amended                5     Original error and offline grade    >
Control failed               9     Baseline first                      >

Compare     Evidence     History     Playground
```

Show scheduled, finished, graded, blocked, interrupted, running and unattempted counts. Explain which counts overlap. Keep finished cases separate from accepted work. Show the time left at scheduled limits with its assumptions. Keep the original target and hard stop in UTC, including downtime. A local clock may count down to the deadline. It cannot advance a case.

Sort attention items by immediate operational problem, evidence concern and product failure. Each item names the affected case, the observed fact, its consequence and an evidence link. Use “cause unknown” where only a symptom exists. Link the [recovery instructions](benchmark-recovery.md) without offering a resume button.

### Compare

Use one panel per client with sections for ordinary and queue work. Default to schedule order. Each row represents a workload, checkpoint and repeat. Freeze the workload column. Show deployed and candidate counts beside a verdict and a short explanation. A cell opens the evidence inspector without losing the current filter.

Offer **Changes only**, **Failures**, **Missing evidence**, **Unexercised** and **Regraded**. Display counts before and after filtering. Show unequal work even if its usage delta is withheld. Use paired dots for eligible elapsed time and token values, stacked bars for raw token composition and a labelled grid for controls. Use exact numbers and distinguish zero from missing. No overall winner chart.

### Evidence

Open two columns on desktop. On a narrow screen, stack the same two records under a pinned case header. Put the first observed difference at the top with links to the underlying fields. Offer these tabs.

| Tab | Content |
|---|---|
| Decision | Requirements, observed facts, explicit failures, missing checks, saved verdict and reasons for excluded comparisons |
| Timeline | Worker, peer, owner and reader lanes from recorded milestones and control events. Show request, acknowledgement, action and finish where available. Offer a chronological table. Select a step to see the associated reply and check. |
| Language and audit | Readable excerpts and changed lines, citation targets, unresolved references, command observations, saved board and commit evidence. Keep a missing excerpt visible. |
| Code and tests | Named failures, defect detection, structure changes, review findings, diff and comparable previous checkpoint |
| Usage | Per-session components, role labels, complete or partial meter, reservation, elapsed time and excluded savings |
| Provenance | Campaign, plan, build, profile, grader, runner pin and amendments, original and effective outcome, recorded and checked hashes, source references |

Treat control windows as time allowed or observed, including waits. They do not measure CPU time or speedup. Show intervals only with known endpoints. Keep order-only events in a list. For the two-site scenario, show the board at the result commit separately from its final state. If only the final state exists, label the earlier state unknown.

Use text and icons alongside colour. Make every chart accessible as a table. Provide keyboard navigation, visible focus, a labelled close button and focus return. Announce new failures once. Keep a selected case still while updates arrive. A “new evidence” notice lets the reader move to the newer snapshot deliberately.

## Running alongside tests

### Processes and hosting

Keep all new viewer files under `tools/benchmark-viewer/` in this checkout. [Preflight](../follow-up/unification/matched/preflight.cjs) fingerprints code, Python and JSON in the matched runner directory. Adding a viewer file there could invalidate the next launch. Leave the installed harness, task board, frozen drivers, runner, plans, receipts and benchmark reports alone.

The existing headless benchmark owns its lifecycle. Start the viewer in a second PowerShell terminal from the candidate-review root. These are **proposed commands** for the implementation.

```powershell
node tools/benchmark-viewer/serve.cjs
node tools/benchmark-viewer/serve.cjs --campaign coordination112b --port 4173
node tools/benchmark-viewer/query.cjs --campaign primary --attention --json
node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --json
```

The first command follows the primary pointer. The second pins a named campaign. Run one of them. Bind only to `127.0.0.1`. Default to [an OS-assigned free port](https://nodejs.org/download/release/latest/docs/api/net.html#serverlisten), print the local address and open it in a browser or VS Code. A requested port conflict must leave the existing process alone. Closing a tab ends its polling. Ctrl+C stops only the viewer. Restarting reads from disk. No startup service, database, cloud upload or dependence on the IDE.

### Read path and updates

```text
Headless runner  →  plan, starts, outcomes, receipts, archives, manifest
                 →  scorecard.json and Markdown at checkpoints

Viewer or CLI    →  read published files  →  validate  →  filter and explain
                                                              ↓
                                                browser or compact JSON
```

1. Load the primary name, pilot and history from the index. Resolve a named campaign under fixed roots. Use the [plan](../kept-data/matched-coordination112b/plan.json) for identity and schedule. Use the [scorecard](benchmarks/coordination112b/scorecard.json) for published state. Treat the Markdown assessment as separate human interpretation. If setup has published no scorecard, show “awaiting first checkpoint”.
2. [The runner](../follow-up/unification/matched/live.cjs) publishes a checkpoint at case start and completion. [File replacement](../follow-up/unification/matched/checkpoints.cjs) is atomic per file. The group can change between reads. Read the scorecard once as bytes, hash it for the snapshot ID and validate case IDs, build trees, pin, clock and schedule against the plan. Never merge Markdown and JSON totals from different generations. A receipt can precede the next scorecard. Wait for publication.
3. Poll every five seconds while visible with one request in flight. On the server check only the pointer, scorecard metadata and optional lock metadata for the selected campaign. Share the cached result across tabs. Re-read changed bytes and periodically recheck the digest even when metadata matches. Use conditional responses keyed by snapshot and observer state. Avoid reliance on [file watcher events](https://nodejs.org/download/release/latest-jod/docs/api/fs.html#caveats). Refresh immediately on return to the tab. Stop automatic reads of pinned closed campaigns. Follow primary changes with a banner if a case is open.
4. Distinguish the observer's last successful read, scorecard file time, last evidence event and observed lock. A lock can cover setup. A saved running row may outlive its process. An absent lock, an unreadable lock or a past allowance prompts a check. None proves a crash. Show the recorded case start from its indexed `.start.json` if available. During long cases say “no newer checkpoint”. There is no live per-turn meter here.
5. On malformed JSON, missing files, a sharing violation or a mismatched plan, retain the last valid view with its name, age and error. Back off to 30 seconds and allow manual refresh. Never carry a previous campaign's values into a new one. Ignore temporary drafts. Cancel stale requests on navigation. Only apply a response to the selection and generation that requested it.
6. Fetch detail for one case on demand. Compare small indexed JSON files against the [manifest](../kept-data/MANIFEST.md) before showing them as checked. Distinguish “reported”, “digest checked” and “independently audited”. A snapshot hash identifies bytes and provides no independent audit. Do not unpack archives, regrade, hash large files or scan scratch directories in the refresh loop.

**Do not poll the runner CLI.** The [status path](../follow-up/unification/matched/compare.cjs) can acquire a lock, restore and publish checkpoints when there is no live owner. The active path can verify retained archives. [Independent audit](../tools/audit-matched.cjs) also extracts archives. Keep those operations outside the viewer. If later adding finer progress, introduce a versioned event feed in a separately validated future runner. Measure its overhead before admitting it to a campaign.

### Shared browser and agent contract

| Proposed file or route | Responsibility |
|---|---|
| `catalog.cjs` and `snapshot.cjs` | Resolve campaign IDs, read a consistent generation and expose source health. No child processes. |
| `history.cjs` | Adapt the four older summary shapes. Preserve raw status, units, source and unavailable fields. |
| `query.cjs` and `explain.cjs` | Shared filters, missing-data reasons, recorded facts and small JSON responses for both clients |
| `serve.cjs` and `public/` | Local HTTP, fixed asset list, semantic HTML, CSS and browser modules |
| `GET /api/v1/campaigns` | Primary, role, run type, version identities, available detail and known caveats |
| `GET /api/v1/campaigns/{name}/snapshot` | Snapshot ID, source times, progress, review state, provisional grade, pair rows, usage and attention items |
| `GET /api/v1/campaigns/{name}/cases/{id}?snapshot=…` | Selected fields, provenance, amendments and recorded events. Return a changed-snapshot response if the generation expired. |
| `GET /api/v1/query` | Allowlisted filters, matches, exclusions and reasons, source snapshot IDs, stable ordering and bounded pagination |

Return a schema version, campaign, case, pair, metric, value, unit, denominator, availability, reason and source path plus JSON pointer where applicable. Use named reasons such as `meter_incomplete` or `missing_reference` only when established by evidence. Otherwise use `withheld_by_scorer`. Emit a short human explanation from these fields. Agents can use the CLI with the server stopped. Distinguish an empty result from a failed read using exit status and structured errors.

### Privacy and isolation

Serve only the included assets and projected fields. Forbid arbitrary paths, symlink and junction escapes, external assets, command strings, direct archive access and arbitrary queries. Reject unexpected hosts and cross-origin requests. Require a per-start random credential for data reads, handed to the local tab via a URL fragment and removed from browser history on load. Keep it out of logs, copied links, child environments and persistent storage. Render untrusted text [as literal content](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html). Disable framing and third-party scripts. Do not send raw scorecards, environment paths, sessions, credentials or hidden tests to the browser.

Loopback alone cannot isolate a worker running as the same user. Test that benchmark profiles cannot read the viewer credential or diagnostic sources. If that separation is unavailable, expose only non-sensitive progress during testing and defer detailed evidence review to an isolated observer or post-run session. Apply the same limits to the CLI. Never inject diagnostics into worker prompts. Share only a separately reviewed, redacted static export if publication is requested later.

## Query all versions

Give the playground two clearly labelled actions. Default to **Search recorded runs**. Use **Prepare new trial** when the user wants to send the same request to several versions. Neither action launches a benchmark from the viewer.

### Search recorded runs

“All versions” covers every distinct recorded harness tree in the supported campaign catalogue. Show commit aliases and every observation. Keep stock as a separate native setup with no tree. Show the catalogue's coverage before running the query. A branch name today cannot identify what was previously tested.

Start with the three generated scorecards and [108](benchmark-results-108.json), [109](benchmark-results-109.json), [110](benchmark-results-110.json) and [111](benchmark-results-111.json). Use the corresponding frozen plan to map each case to an arm. The first two summaries lack a primary name. Some use `setup` rather than `arm` and `workerSeconds` rather than case duration. Join by validated case ID. Keep measurement scopes separate. Deduplicate overlapping catalogue references by campaign ID. Flag conflicting sources. Other studies, untested tags and unrecognised formats appear as coverage gaps until an adapter exists.

| Control | Example |
|---|---|
| Scope | All recorded builds · pin deployed `c423e6b` · show historical evidence |
| Scenario | Two sites · Codex · Queue · checkpoint 1 · repeat 1 |
| Filter | Reader passed and accepted jobs below requested |
| Columns | Build, campaign, runner, controls, accepted, review state, evidence |
| Result | Pilot 111 candidate `c91e00a` passed the reader control and accepted 0/3. Open the [review](replication111a.md) to inspect the remaining conditions. |

Other presets should find unresolved citations despite passing tests, work with incomplete meters, changed wording with the same delivery and unresolved controls after a restart. When text is absent, report the missing sample count. A filter on an unknown value cannot silently act as “false”.

Use a small field picker, comparison operators and a literal search over permitted excerpts. Avoid free-form SQL or a model translating questions at first. Return a version table with a visible baseline and one selectable comparison. Mark each observation **matched within campaign**, **historical context**, **missing counterpart** or **conditions unknown**. Show both missing and unmatched cases. The official scorer alone supplies a measured advantage.

Selecting two results opens aligned tabs for input, response, changed files, test evidence, task record, queue actions and usage. Offer plain text and line diffs, wrap long lines and collapse identical regions. Align steps by role, control key and occurrence. Preserve unmatched actions. The first observed divergence is a starting point for investigation. It does not prove cause. Copy a filter link or equivalent CLI query, excluding prompt text and secrets.

### Prepare new trial

The [existing scheduler](../follow-up/unification/matched/matrix.cjs) supports fixed QUICK and FULL schedules. The [launcher](../follow-up/unification/matched/compare.cjs) validates specific build sets and spending limits. An arbitrary prompt across N versions needs a separate diagnostic runner. Preserve the official schedules and scoring rules.

```text
New trial                                      Exploratory · draft
Task      Explain the change, name the exact test and show what remains.
Fixture   Small coding handover             Mode   Ordinary
Client    Codex     Model and effort        [pinned settings]
Builds    main     deployed     candidate   [+ recorded tree]
Baseline  deployed                          Repeats   1

Preview    3 distinct builds × 1 client × 1 repeat = 3 cases
           [roles, maximum time, reservations, unavailable inputs]
           [Preview differences]             [Prepare trial manifest]
```

1. Start from a blank prompt, a vetted template or recoverable inputs on a recorded case. Show exact proposed text and a diff from the source. Never copy hidden grades, old answers or credentials into the next prompt. Missing tools, prompts or fixture files prevent an exact rerun claim.
2. Resolve **all available versions** to an explicit list of local, stageable trees. Show `main`, deployed, candidate, selected tags or commits and optional stock separately. Deduplicate identical trees within a setup. Explain exclusions and require review of the final list. Keep each client in a separate group. Stock cannot demonstrate native task-command compliance.
3. Freeze prompt bytes and hash, fixture revision, seed, client version, model, effort, profile, installation, permitted tools, mode, role script, grader, repeats, run order, timeout and budget. For queues, specify the owner's approval, stop and handover sequence. Rotate build order across repeats. One exploratory prompt cannot establish a product ranking.
4. Show case count, expected model roles, maximum duration, total reservation and client caps before spending. Export a draft locally. A separate CLI validates it, previews the exact resolved plan and requires explicit live authorisation for that plan digest and limits. No background launch on refresh. Block execution during an official live campaign on the same host or account. Recheck immediately before each case. An unavailable or ambiguous lock check defers launch.
5. Use disposable homes, independent clean fixture copies and isolated actual installations. Never switch the working checkout or point the installer at the live home. Keep tool access bounded to the fixture and required runtime. Run supported builds sequentially. Fail closed on a changed tree, changed plan, missing isolation, incomplete usage or exhausted limits. Preserve every attempt. Never silently retry a paid case.
6. Use a distinct trial ID and a separate exploratory catalogue. Store outputs required for later comparison under a new `kept-data/playground-<id>/` path. Register each input in the manifest with SHA-256, producer and reader. Append new versions beside old ones. Keep the official primary pointer, grade and campaign receipts untouched. Give a free prompt with no reliable grader a qualitative comparison only.
7. Reopen the results in the same comparison inspector. Show the exact answer, actions, diff, evidence, errors and consumption for each build where captured. A changed prompt starts a new trial. Users can see whether an improvement came with a missed check or an unclaimed next task.

## Implementation order

Each stage ends with a working demonstration. Stages 1–3 form the first release. Stage 4 extends evidence coverage. Stage 5 introduces model spending and is independently deployable.

| Stage | Work and dependencies | Acceptance demonstration |
|---|---|---|
| 1. Read and explain | Define the versioned field contract, campaign catalogue, snapshot reader and CLI. Use small synthetic fixtures plus opt-in reads of local evidence. | Load all 76 scheduled rows and 38 matched pairs in Full B. Reproduce the Claude hold above, with the withheld usage comparison and both case 5 grades. |
| 2. Monitor and inspect | Add read-only server, display controls, comparison table, evidence tabs and agent responses. Depend only on stage 1. | Open alongside simulated background checkpoints. A new case appears on the next successful poll. Stop or crash the viewer and observe uninterrupted case publication. |
| 3. Search versions | Add legacy adapters, coverage, filter presets, pinned comparison and text differences. | Reproduce the four recorded pairs above. Find only the pilot 111 candidate when filtering for reader passed and fewer jobs accepted than requested. Show unmatched versions. Verify zero model calls. |
| 4. Deep review | Add post-run extraction, source spans, structure and prose panels, blind forms and interval selection. | Trace one claim to the exact committed evidence. Show a missing link, a wrong answer and unavailable text separately. Prove original hashes and verdicts remain unchanged. |
| 5. New trials | Add an isolated `tools/benchmark-playground/` runner, validated draft, dry preview, caps and exploratory results adapter. | A fake-provider rehearsal across three trees proves identical inputs, bounded costs, isolation and stop behaviour. A separately authorised small trial must pass before wider live use. |

### Tests and release gates

Use the repository's Node test style under `tools/benchmark-viewer/tests/`. Add a small browser test suite for the user journeys. Keep tests independent of paid clients and local private archives. Use generated fixtures in temporary directories. A separate read-only compatibility check can use this machine's retained evidence.

| Risk | Test and required result |
|---|---|
| Wrong grade | Cover measured failures, valid timeouts, blocked and missing cases, unexercised controls, a null delta, and equivalent deliveries. Compare each displayed verdict against the saved scorer output. |
| Misleading cost | Use incomplete and shared-session meters, zero accepted jobs and an interrupted controller. Keep all raw usage once. Withhold undefined ratios and savings. |
| Lost history | Load a stock pilot, repeated trees, identical case IDs across campaigns, a changed grader, an unknown format and a missing peer. Preserve every distinct observation and report exclusions. |
| Inconsistent refresh | Simulate startup, temporary files, partial publication, replacement during a read, a stale lock, a dead observer, a changed primary and out-of-order responses. Keep each view on one valid generation. |
| Interference | Run the same synthetic schedule with the viewer off and on. Compare published bytes using a fixed test clock. Assert zero viewer writes to runner roots, zero locks acquired, zero archives extracted and zero model calls. Measure I/O and elapsed time across repeats before running beside a timed campaign. |
| Unsafe display | Try a script inside an answer, unsafe filenames, junctions, an oversized diff, cross-origin reads and a leaked deep link without credentials. Display plain text or reject the request. Verify private fields are absent from responses. |
| Usability | Complete monitor → failed control → receipt → version comparison with keyboard alone. Pause updates, switch tabs, resize to a phone width and return to the same selection. Test without colour. |
| Agent parity | Run the same filter through the CLI and API against one snapshot. Compare IDs, reasons, denominators, sources and exclusions exactly. |
| Trial isolation | Alter a draft after preview, repeat a tree, start during an active campaign, exceed a cap and interrupt a fake provider. Reject invalid starts, retain partial results and never auto-retry. |

Proposed checks after implementation, from this checkout

```powershell
node --test tools/benchmark-viewer/tests/*.test.cjs
node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --json
node tools/benchmark-playground/run.cjs --dry --fixture handover
```

**First release decision.** Ship when the two worked examples are reproducible in both browser and CLI, a reviewer can explain a hold from the displayed evidence, and the simulated runner completes normally through observer restarts. Keep the Markdown reports as the portable record. Defer a second database, network hosting, continuous archive indexing and live control of official tests until an observed need justifies each one.
