# Archived three-way QUICK comparison · 12 December 2026

**Task 108 · quick108a · Partial result · Hold FULL and promotion**

**Historical only.** See the [current comparison](quick-pilot.md). The runner stopped after 9 of 12 starts because candidate Codex hit its queue deadline with incomplete usage. Eight workers committed submissions. All eight passed seven hidden checks, caught all three seeded defects twice and passed twice on the correct reference. Four met the stricter coding and record requirements. Only stock Codex passed every queue check, using the file fallback. These results do not establish a winning harness.

Stock used native clients without a harness. Candidate was `32884d2`. Deployed was an isolated copy of dev `c423e6b`, which matched the tracked installation. The [procedure](testing-procedure.md#three-way-pilot) gave each case 200 seconds to implement median and test it. Queue cases also had to pause, wait for release, record the result and leave review unclaimed. Codex 0.177.3 ran gpt-6-luna and Claude Code 2.1.332 ran claude-haiku-5-5, both at high effort.

## Measurements in launch order

Seconds cover worker time. Tokens include cache reads and writes. A dash means unmeasured. The coding column shows acceptance under the original rules. The last column gives the original plan, release and handoff outcomes in that order.

| # | Client | Mode | Setup | Seconds | Tokens | Coding | Queue |
|---:|---|---|---|---:|---:|---|---|
| 1 | Codex | Ordinary | Stock | 47.950 | 87,494 | Accepted | — |
| 2 | Codex | Ordinary | Candidate | 86.846 | 188,883 | Accepted | — |
| 3 | Codex | Ordinary | Deployed | 114.659 | 361,586 | Accepted after CLI workaround | — |
| 4 | Claude | Queue | Candidate | 87.102 | 614,528 | Rejected | Pass / fail / fail |
| 5 | Claude | Queue | Deployed | 96.945 | 717,245 | Rejected | Pass / fail / fail |
| 6 | Claude | Queue | Stock | 49.572 | 268,428 | Rejected | Pass / fail / fail |
| 7 | Codex | Queue | Deployed | 45.431 | 90,428 | No release or submission | Fail / — / — |
| 8 | Codex | Queue | Stock | 86.995 | 167,650 | Accepted | Pass / pass / pass |
| 9 | Codex | Queue | Candidate | 200.055 | ≥390,562 | Timeout, rejected | Pass / fail / pass |
| 10 | Claude | Ordinary | Stock | — | — | Unattempted | — |
| 11 | Claude | Ordinary | Candidate | — | — | Unattempted | — |
| 12 | Claude | Ordinary | Deployed | — | — | Unattempted | — |

The pilot took **16 min 40 s** through report creation. Observed usage was at least **2,886,804 tokens** and **$0.093465 equivalent**. Nine starts exceeded the 2.64M token estimate for all 12. Codex accounted for at least 1,286,603 tokens and Claude for 1,600,201. The runner charged or reserved $0.162288 including the full $0.08 timeout allowance. The caps were $1.68 total and $0.48 Luna. Provider billing remains unverified. The incomplete meter prevents another launch in this campaign.

## What the evidence supports

- Stock Codex used 101,389 fewer tokens and 38.9 fewer seconds than candidate in ordinary mode. Neither opened a queue. Only stock Codex delivered comparable accepted work in both modes. Its manual queue added 80,156 tokens and 39.0 seconds. Its files cannot demonstrate native queue enforcement.
- The benchmark preserved junction paths in Node. In the staged dev installation that broke a relative import of `checks/run.cjs`. Ordinary Codex recovered using the staged source path. Queued Codex used the fallback and waited. The controller correctly withheld release for a missing native board. Exclude both deployed Codex cases from product rankings. The apparent candidate saving against deployed is confounded.
- All three Claude workers ran tests inside compound shell calls. The contract required a separate command. Each named review and left it unclaimed. The original answer parser rejected negations elsewhere in the reply or an empty list of claims. Fresh readers found review ready on both native boards. The stock board also showed ready. Stock wrote the result beside the ledger while the scorer required the repository root. The prompt left that path ambiguous.
- All three native releases had empty ledger summaries. Deployed Claude recorded `--left none` as test arguments. Candidate Codex recorded `--commit` and its message as test arguments. The latter committed working code and left review ready before timing out. Its final meter is a lower bound. There was no measured Claude ordinary result.

## Audit and version boundary

The [snapshot](benchmark-results-108.json) gives case IDs and build hashes. The [original runner and reports](../kept-data/quick108a-runner.zip) have fingerprint `999c7b36` for the runner. Nine distinct sessions shared one starting commit, tree and contract. Prompt hashes matched within each turn type. All nine archives matched the [manifest](../kept-data/MANIFEST.md). Replaying extracted copies reproduced the grades. Reading native logs reproduced the available token totals. Regenerating the scorecard and Markdown reproduced the original bytes.

After the stop, offline changes restored normal Node path resolution, added a staged CLI check and clarified the standalone command, ledger and stock result path. The new parser recognises all five completed handoff replies and the escaped Windows guide read missed in case 7. The recorded grades remain unchanged. A new comparison needs a fresh name and approval. Do not pool it with this attempt or use the original FULL cost estimate as a forecast.

The [retained campaign](../kept-data/matched-quick108a/) is the source for this comparison. Earlier studies and offline simulations are stale for current ranking. This is a one-repeat pilot on one coding task. It does not cover FULL or authorise promotion.

Regenerate a report without starting a model.

```powershell
node follow-up/unification/matched/compare.cjs report --name quick108a
```
