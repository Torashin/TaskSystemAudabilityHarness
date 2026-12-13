# Benchmark observatory

Run from the candidate-review root with Node 22 on Windows.

    node tools/benchmark-viewer/serve.cjs --read-only --open

**Read-only** follows the primary campaign during a run. Monitor shows examples from completed pairs. Compare opens the decision, timeline, language, code, usage and provenance tabs. History searches finished observations across separately labelled campaigns. Active and future cases expose progress only. The server disables simulated examples, trial preparation, review forms and recovery instructions in this mode. A browser parameter cannot enable this mode. Keep the private tab away from workers.

To explore simulated results and the playground in the standard viewer, run

    node tools/benchmark-viewer/serve.cjs --open --examples

The viewer binds to an available port on 127.0.0.1 and opens a private tab. The terminal prints the public address. The tab drops its credential fragment after loading. Keep the tab open. A copied URL or reload alone cannot authenticate. To get another tab, start a new viewer. In an interactive terminal you can omit `--open` and open the private link yourself. Never share that link. Use `--campaign coordination112b --port 4173` to pin a campaign and port. A busy port fails without stopping its owner. Ctrl+C stops the foreground viewer.

The default follows the primary campaign. **Try examples** switches to temporary synthetic cases. **Return to recordings** restores the live catalogue. The flag `--examples` enables that switch. The examples reproduce the worked comparisons in a smaller schedule. They include invented replies and timings.

[Live checkpoint](screens/live.png) · [Monitor](screens/monitor.png) · [Compare](screens/compare.png) · [Decision](screens/decision.png) · [Timeline](screens/timeline.png) · [History](screens/history.png) · [Playground](screens/playground.png) · [Phone](screens/mobile.png)

Only the live checkpoint screenshot uses retained progress. All other screenshots use fixtures.

## Performance

[Chart preview](screens/performance.png) · [Assessment](../../docs/benchmark-dashboard.md). The primary campaign stopped after case 52 of 76. Monitor shows the final state without a forecast. The last pair had a spending violation and remains visible in Compare. Performance excludes it.

In read-only mode the primary FULL campaign opens on **Performance**. Choose a model and optionally one workload. The top counts compare accepted jobs in each finished, valid pair. A tie includes pairs where neither build delivered anything. Each chart compares deployed and candidate. Expand **Individual cases** and choose a workload, checkpoint and repeat to open the underlying evidence.

For each measure, include only pairs with values on both builds. Calculate the fraction for each case before averaging. Average the repeats and checkpoints of each workload together, then weight each represented workload equally. **Coverage by workload** shows the matched sample for each figure. Raw token averages exclude incomplete meters. Case details retain the reported lower bounds. Lower raw use or fewer lines on unfinished work cannot earn an efficiency win. The averages describe the selected observations and have no effect on the official scores.

- **Handover clarity** is the fresh reader’s 1–5 judgment on the repairs or research handover. A missing rating stays unrated. Word and sentence counts describe the displayed reader answer. They cannot establish the quality of the original writing.
- **Research traceability** counts results reproduced from final source, committed and cited in the record. Divide by all requested jobs. The writing table also shows the fraction of submitted results with all three checks. A missing result cannot improve the first fraction.
- **Tokens per accepted job** divides total usage by accepted jobs only where both meters are complete, accepted counts match above zero and the official comparison permits a token difference. Raw case usage includes failures and lower bounds. Expand the breakdown to see uncached input, cache reads, cache writes and output.
- **Code and delivery** use benchmark checks, seeded defects, SlopCode line counts and recorded control outcomes. Code & tests also reports duplicated lines and the recorded verbosity and erosion values where captured. Review correctness before drawing conclusions from size.

These charts read the saved scorecard. They run no new judges, combine no campaigns and give no overall quality score. A separate blind review can cover gaps after the run.

## Reading results

- Monitor counts finished observations independently of acceptance. Interruptions include controller cutoffs on otherwise graded cases. Schedule time includes overhead and the entire allowance of a running case. A past allowance warrants investigation. File time and the observer's read time have different meanings.
- Compare groups rows by client and mode. Its transitions describe the saved compliance fields. Candidate minus reference uses the saved scorecard deltas. Raw costs on unequal work cannot earn savings. A missing verdict stays unknown. For FULL B choose Regraded and open Three repairs. Both sides reached 75/75. Check citations and command observations, then Provenance for the original receipt and the offline amendment.
- Timeline aligns actions by role, control and occurrence. Bars use elapsed time from each side's first dated action and include waits. A missing end yields no interval. Select a row for the request, reply and board. Keyboard users can Tab to a button, press Enter and use Escape to return.
- History keeps repeated trees and individual observations. Choose Two sites, Codex, checkpoint 1 and repeat 1 for four recorded pairs. The reader-passed, jobs-short preset leaves the Pilot 111 candidate. Pin a build before filtering to retain it across searches. Cross-campaign differences are descriptive. Copy CLI omits literal excerpts.
- **Recorded** refers to the published fields. **Derived** includes coverage, text diagnostics, ratios, transitions and offline structure. **Review** is a separate local assessment. A dash means missing input. N/A marks an inapplicable denominator. Unexercised controls remain distinct from failures.
- Pause display suspends automatic refresh in that tab. The visible primary polls every five seconds. A pinned historical view requires manual refresh. Read failures preserve the last valid view where available and retry after 30 seconds. The inspector stays on its selected generation. Close it to accept pending evidence.

The benchmark operates independently. The viewer never calls status, resume, grading or audit commands. No observer action can approve promotion. See [recovery instructions](../../docs/benchmark-recovery.md) for the operator procedure.

## CLI and access

    node tools/benchmark-viewer/query.cjs --campaign primary --attention --json
    node tools/benchmark-viewer/query.cjs --campaign coordination112b --case ordinary75-1-1-claude-ordinary-dev --json
    node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --json
    node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --preset reader-short --json

Use `--examples` for generated cases. Add `--limit 40 --offset 40` for another page. Maximum page size is 200. Other filters include mode, model, arm, status, tree, text and `--field accepted --op lt --value 3`. Presets are reader-short, citations, partial, wording, restart and unmatched. Exit codes are 0 for a successful read, 1 for empty matches and 2 for errors or restricted queries.

Profiles on this machine can share an OS identity. While a matched campaign lock is visible or unreadable, the default viewer and CLI restrict recorded queries and details to progress. A live running row also restricts its campaign. Only the explicit read-only viewer can inspect finished cases during that period. It reads published fields and checks receipt digests on inspection. Raw archives and code diffs that require extraction stay offline. A lock may cover setup. Its absence cannot prove every worker has stopped. The viewer cannot deny same-account access to the underlying checkout. Keep credentials, private exports and the authenticated browser away from workers. Do not run a remote tunnel. A record hash identifies bytes and cannot certify an independent audit.

## Offline evidence and review

After testing ends, extract one verified archive at a time. This example emits JSON to stdout.

    node tools/benchmark-viewer/extract.cjs replication112a replication-1-1-codex-queue-candidate

The command requires Git and tar. It verifies the retained digest and receipt, copies the archive to a fresh temporary folder and reads selected Git objects into a bare store. It never checks out or executes the archived project. It compares the initial commit to HEAD. It records file spans, result hashes, the board at the combine commit, the final board, task records, the last identified worker answer and available finish diagnostics. It limits archives to 128 MB and supports standard loose refs and packed objects. Unsupported layouts fail closed. The viewer does no archive work during refresh.

To inspect a packet, save the JSON as UTF-8 and choose **Code & tests → Load derived analysis** for the same observation. Keep reusable packets under a fresh kept-data folder with their own manifest and SHA-256. Imported packets must identify the same case and original archive. Treat imports as local annotations. Independently verify any annotation before relying on it. Text samples can be clipped and redacted. Pattern density uses the checkout's prose checker on the displayed sample. No text means no language measurement.

Open the review form from Language & audit or Code & tests. It draws one side, omits the product header and shows the available repository record. Reviewers should avoid prior exposure to build identities. The form cannot erase knowledge from earlier inspection. A separate verifier uses session evidence. Correct earns one, partial earns half, wrong and unrecorded earn zero. A missing mark withholds the total. Record evidence spans, omissions, reviewer and verifier. Export locally. These assessments never enter official scoring.

## Playground

Start in History for existing evidence. Preparing a new task uses a template, blank text or the first recoverable prompt under Provenance. Redaction, missing settings and different fixtures prevent exact historical replay. Keep secrets out of drafts. Choose fixture, models, mode, seed, repeats, effort, baseline and builds. Preview lists the order, time, reservation in cents and caps. The resolved list covers main, deployed, candidate, local indexed trees and optional stock. Identical trees share one setup. Stock has no native task compliance.

Export a draft, then review the CLI preview and use its digest.

    node tools/benchmark-playground/run.cjs --dry --fixture handover
    node tools/benchmark-playground/run.cjs --dry --draft trial.json
    node tools/benchmark-playground/run.cjs --simulate --draft trial.json --digest <reviewed-sha256>

The CLI stages trusted repository trees into disposable homes. It runs each installer, task commands, the stop hook and a deterministic public test. Queue mode exercises hold, release, claim, measured finish and handover. The simulated provider makes a fixed fixture change. Client labels and role scripts represent a rehearsal. They do not invoke models or measure model quality. Simulated token estimates are illustrative. The CLI checks the schedule before each case, retains attempts and stops on uncertainty, timeout, changed inputs or cap violations. Review the reported path under `kept-data/playground-<id>/`. Each new trial has its own manifest. Open report.json from Playground to compare results.

**Live execution is disabled.** This checkout has no qualified isolation boundary or verified spending meter for arbitrary prompts. Even a matching authorisation digest cannot enable live calls. A future live adapter needs an isolated account, bounded tool access, independently reconciled usage, an explicit approval bound to the exact plan and a separately authorised small trial.

## Maintenance and verification

The runtime uses Node built-ins and repository checks. `catalog.cjs` confines file access. `snapshot.cjs` joins frozen plans by case ID, validates the published generation and caches it for up to 30 seconds between digest checks. `explain.cjs` projects permitted fields and historical variants. `query.cjs` serves CLI and HTTP filters. `serve.cjs` exposes version 1 GET routes under /api/v1 for campaigns, campaigns/{name}/snapshot, campaigns/{name}/cases/{id}?snapshot=... and query. The browser uses semantic HTML and SVG. Asset paths are explicit. `public/plan.js` resolves both browser and CLI drafts. The trial runner lives outside the observer process.

    node --test tools/benchmark-viewer/tests/*.test.cjs
    node tools/benchmark-viewer/tests/compat.cjs
    node tools/benchmark-viewer/tests/browser.cjs
    node tools/benchmark-viewer/tests/rehearse.cjs

The first suite uses temporary data. The second checks retained formats without changing evidence. The browser suite needs Playwright Core 1.59.1 and its Chromium installation. Set PLAYWRIGHT_PATH to the local package directory if it is outside Node resolution. Set CAPTURE to an output directory to save screenshots. The rehearsal needs the local Git trees, tar and Node. Both ordinary and queue modes run in temporary roots. Temporary outputs are retained. No check requires model access.

When a new report format appears, add a fixture for its identities, units and exclusions before extending the adapter. Keep the viewer outside the fingerprinted runner. Unknown or conflicting source data must remain visible. Never infer a passing case from partial observations.
