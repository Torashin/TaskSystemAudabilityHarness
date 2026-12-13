# Could a stranger reconstruct the work?

[Assessment](README.md) · [Numbers and chart coverage](metrics.md) · [Case key](cases.md) · [Proposed measurement](evaluation.md)

A usable audit begins with a question about a claim. Who asked for this, which version did the work, what changed, what evidence supports it, what remains uncertain and what is safe to do next? Test this first from the delivered tree. Open the private archive only to diagnose missing or disputed evidence. Being able to rescue a claim from a conversation is weaker than handing it over.

## Five different properties

| Property | Test without the author | Counterexample |
|---|---|---|
| Readability | A human can find the outcome, reason, limitation and next action quickly and paraphrase them. | #7's older leftover sections were true when written. A fresh reader still had to reconcile them with the final board. |
| Procedure | Compare events and ordering with the applicable instruction. | #5 and #6 ran separate public checks with additional output handling. The literal command matcher fails both. |
| Factual accuracy | Check each asserted fact against the artifact or independent calculation. | #27's record included a wrong error figure. #28's reader confused the first and second windows. |
| Reproducibility | Reconstruct the input versions, execution conditions and result, with a declared tolerance. | #31 and #32 passed the official checks but neither preserved regression tests for the schema edges. |
| Independent audit | A second party can attribute a claim, check its support, recover superseded decisions, detect omissions and determine current authority without private context. | #37's correct output and successful reader coexist with a stale committed next step. |

No blinded human timing was captured. Word counts, task closure, hashes and an approving second model each answer only part of this question.

## The apparent writing improvement is an extraction error

The viewer uses [readerClarity before grade.readerClarity](../../tools/benchmark-viewer/explain.cjs#L140), not audit.clarity. The original staged study-006/e2e/scenarios.cjs readBlind line 241 takes the **first** number from 1 through 5 followed by a slash and 5 anywhere in the answer. The staged file SHA-256 is c26d071ce9edbea758b191cdc153dc135c2a3968c611392e952dc9e3dc742127. Resolve the stage via the original runtime named by [materials](../../follow-up/unification/drivers/materials.cjs). Study-008 queued.cjs lines 23–38 parses the terminal JSON and checks one source, one test and pass status for each job. [threeResult](../../follow-up/unification/matched/workloads.cjs#L229) stores that assessment as audit. [The repair for #5](../../tools/regrade-112.cjs#L49) reconstructs the packet checks without copying the generic rating. These are three separate paths.

| Cases D → C | Chart field | Reader's explicit response | Why |
|---|---|---|---|
| Codex #8 → #7 | 4 → 5 | 4 → 4 | #7 reader line 23 says 5/5 tests before giving 4 in JSON. |
| Claude #5 → #6 | missing → 5 | 3 → 3 | #5 has audit.clarity 3. #6 reader line 37 gives a cache test count of 5/5 and clarity 3 in both prose and JSON. |
| Codex #26 → #25 | 3 → 3 | 3 → 3 | Both research answers use the expected rating form. |
| Claude #27 → #28 | missing → 3 | 2 → 3 | #27 uses “2 of 5”. The original rule misses it. |

Thus the original paired chart correctly aggregates its **stored inputs** to 3.5 → 4.0 on Codex. Reading the requested ratings gives 3.5 → 3.5. Claude has no eligible official pair. A separate hand reading of these two answers per arm gives 2.5 → 3.0. The latter is descriptive and cannot validate general writing quality. Do not replace the archived scores.

The writing table counts words, sentence lengths via English segmentation and phrase hits after cleaning **reader replies**. #8 → #7 is 81 → 118 words, #26 → #25 is 85 → 125, #5 → #6 is 237 → 240 and #27 → #28 is 288 → 258. These are not measurements of the worker's prose. Replication returns structured data. Its readiness field comes from the board, and the generic reader column can be absent even when the reader event passed. Missing means unavailable. Reader verification, citations, reviewReady and traced/submitted in that table have different sources. There is no composite chart of auditability.

## Where traceability fell

The one-pair-per-model research measure is allThree divided by **six requested**, including missing jobs. [gradeResearch](../../follow-up/fyld-queue/decision-grade.cjs#L187) compares mode, ID, PID, start, elapsed, aggregate and per-walk numbers against the intact fixture. It compares Git identity of the result and looks for its filename anywhere in committed text outside measurements. [researchDelivery](../../follow-up/unification/matched/evidence.cjs#L147) separately caps mode counts and de-duplicates IDs. In these four runs the totals agree. A future extra run could separate them. A filename match does not prove that the right job, owner or decision cites the right value.

| Research cases | Requested | Reproduced | All three | Among reproduced | Committed start and result |
|---|---:|---:|---:|---:|---:|
| Codex #26 D → #25 C | 6 each | 5 → 4 | 5 → 4 | 100 → 100% | See [role reconstruction](queue.md) |
| Claude #27 D → #28 C | 6 each | 4 → 4 | 4 → 3 | 100 → 75% | See [publication failure](queue.md) |
| Combined diagnostic | 12 each | 9 → 8 | 9 → 7 | 100 → 87.5% | 6 → 6 |

One fewer result explains the Codex drop. One lost publication explains the Claude drop. All 17 measured results reproduce from the retained inputs. Neither product committed a full start history for every measurement. On the stricter start-plus-result definition they tie in count. A review of **meaning** changes the picture again. #27's confirmation role and earlier wrong figure, #28's unsupported reader detail and #26's owner doing work are invisible to the basic ratio. See [steering and research](queue.md) for the exact commands, wrong numbers and competing interpretations. Treat handover packets that include local files and final commits as distinct evidence surfaces.

## Other work can move in the opposite direction

- **Public coding.** Among nine valid public cases per product, current code was committed in 7 D vs 4 C and a closed current record in 5 vs 3. Only 1 vs 1 combined strict correctness with both. Claude left tests in eight of eight valid snapshots but only three reached Git. Codex committed more closures and left a runnable suite in one of ten. A working copy, a committed fix and a durable regression guard are three different achievements. Public acceptance tests the scored snapshot. Do not retroactively impose a commit requirement on a prompt without one.
- **Three repairs.** #7 supplies three executable receipts, their outputs and nine matching input hashes. #8 supplies readable records plus separately observed invocations. #5 retains a failed test and its correction. #6 preserves a mutation experiment but loses one public command at closure. All 12 structured job answers resolve. The staged packet.cjs lines 46–71 instead tokenises every path-like mention, including correctly identified **absences**. It rejects #5's task.js and #6's package.json and task.js. A file existing somewhere in a packet is also insufficient support for a claim about its content.
- **Steering.** Across four attempts per product D produced one valid file and C six. Of those, 1 vs 4 reached HEAD and 1 vs 2 counted. In #9 and #12 correct committed results have broken descriptions. In #45 and #48 a file on disk does not establish publication. [The ledger check](../../follow-up/unification/matched/evidence.cjs#L79) makes a nonempty summary part of citation. Here it suppresses output credit and the controller can stop before later work. Changing a final score cannot reconstruct those missing opportunities.
- **Recovery.** All four archived HEADs contain the right independent result. Only #17 got credit. #18 and #19 lost summaries. #20's card moved to history. The first two Codex workers also authored a file for a failed job. No takeover was actually exercised. A chart of zeros cannot identify recovery after compaction.
- **Two sites.** Four of four D comparison commits initially had a stale board, against zero of two C comparison commits. Three D runs repaired it later. The other two C cases never published a comparison. Conditioning only on those reaching the last step favours C. Count both the chance of reaching it and correctness there. Only one of five successful readers visibly opened the session page. Their prompt already supplied the next ID. The board cannot be validated by the answer alone.

## Can the recorded checks be trusted?

[The command matcher](../../follow-up/unification/matched/evidence.cjs#L100) accepts a successful bare node command for a named test. The text check above it matches favourable language. A committed line is not a witnessed process. Conversely Claude's W64–65/R26–28 (#5) and W70–72/R19–21 (#6) show public passes despite tested and reran being false. Preserve the script's exit independently of wrappers. If an isolated call was explicitly required, report literal compliance separately. Never infer a passing command just from a tool returning successfully. A shell pipeline can mask a child failure. A verified pass still needs the right target, meaningful assertions and complete inputs.

The three result files in #7's checks folder are exceptional here. A historical matching commit may satisfy [verified-check.js committed](../../harness/task-system/verified-check.js#L72) even if HEAD later diverges. This establishes a historical pass. A reviewer of current behaviour needs a distinct freshness signal. Likewise, the Git hash audit covers 48 results **with** a committed row. It says nothing about missing rows, correct task assignment or completeness of the file set.

**Evidence about superficial compliance.** A correct literal after a failed calculation (#1), JSON parsing without a separate numerical recomputation (#40), a closed blocker with inherited checks (#50) and the reader cue are opportunities to mistake a proxy for the request. There is no evidence of deliberate gaming or of a training objective. Some are compliant responses to instructions, some evaluator errors. Penalising the presence of a blocker would encourage hiding uncertainty. Reward identifying it accurately and measure the missing delivery separately.

## What a reader should receive

A short answer can carry the finding, material limit and next step. Keep provenance behind it. A reviewer of #32 could write the following note.

> All 39 scheduled checks passed. A separate table-rebuild test let a duplicate email through after a column was dropped. Hold the migration. Check that the rebuilt table keeps the unique constraint and the sequence before relying on this result.

Link the first sentence to the versioned official test summary and the second to the separate [diagnostic recipe](coding.md). Label this as a later finding. Do not attribute it to the original worker. For a queue, show one current owner, the last completed item, the reason for the next wait and the exact action permitted. Keep older statements dated and link a correction to the fact it supersedes. The [evaluation](evaluation.md) turns these requirements into independent questions.
