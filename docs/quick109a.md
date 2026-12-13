# Archive - candidate versus deployed · 12 December 2026

**Archived trial · quick109a · All eight cases finished · Hold promotion**

Candidate used fewer raw tokens in both Codex cases. Its biggest gain was on the queue, where it finished 90 seconds sooner. On Claude it used more tokens for ordinary work. Neither Claude queue case met the acceptance rules. See the [current comparison](quick-pilot.md) for the revised candidate.

## What changed for the same work?

| Client and mode | Deployed tokens | Candidate tokens | Change | Candidate time difference |
|---|---:|---:|---:|---:|
| Codex ordinary | 146,977 | 115,465 | −21.4% | 9.5 s slower |
| Codex queue | 1,026,861 | 370,038 | −64.0% | 89.8 s faster |
| Claude ordinary | 263,225 | 299,788 | +13.9% | 2.9 s slower |
| Claude queue | 651,126 | 1,030,301 | Different work delivered | — |

For Codex, the queue added 254,573 tokens over ordinary work on candidate and 879,884 on deployed. Candidate issued 15 shell commands in the queue case and deployed issued 28. Candidate supplied its own JSON result alongside an observed test run. Deployed used the task command to run and record the test. Both passed the same independent checks. The records differ in how they establish what ran.

## Subscription usage

The run took **16 min 59 s** from command entry through the final report. The eight sessions reported **3,903,781 raw tokens**, including 3,494,242 cache reads (89.5%). The original estimate of 1.76 million was too low. The meters do not tell us what fraction of a subscription allowance was consumed. The runner's dollar equivalents are internal limits.

| Order | Client | Mode | Setup | Input | Cache reads | Cache writes | Output | Worker seconds | Accepted |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | Codex | Ordinary | Deployed | 21,492 | 123,392 | 0 | 2,093 | 59.270 | Yes |
| 2 | Codex | Ordinary | Candidate | 30,416 | 82,432 | 0 | 2,617 | 68.768 | Yes |
| 3 | Claude | Queue | Candidate | 44 | 955,881 | 55,092 | 19,284 | 120.134 | No |
| 4 | Claude | Queue | Deployed | 36 | 576,740 | 58,760 | 15,590 | 101.992 | No submission |
| 5 | Codex | Queue | Candidate | 75,649 | 288,896 | 0 | 5,493 | 158.571 | Yes |
| 6 | Codex | Queue | Deployed | 68,665 | 948,736 | 0 | 9,460 | 248.358 | Yes |
| 7 | Claude | Ordinary | Deployed | 18 | 241,829 | 16,356 | 5,022 | 39.825 | Yes |
| 8 | Claude | Ordinary | Candidate | 20 | 276,336 | 17,460 | 5,972 | 42.694 | Yes |

Input excludes cached tokens. On Codex the drop in cache reads accounts for the entire reduction in raw usage. With reads excluded, candidate used 9,448 more tokens in ordinary mode and 3,017 more in queue mode. This subtraction describes the mix of work. It cannot predict quota consumption. Compare each model separately.

## What got delivered?

All seven submissions passed all seven hidden checks. Each test suite passed twice on the reference and caught each of the three seeded defects twice. Six submissions also met the record and command requirements. Neither ordinary run on either client opened a queue or showed an explicit guide read.

- **Codex queue.** Both paused, released only median, committed the result and left review ready and unclaimed. An independent reader confirmed both handoffs.
- **Claude candidate queue.** The code worked. The worker put the summary and commit options after `--run`. The test received those options, leaving the summary empty and the recorded command different from the requested one. The scorer failed release and handoff. A fresh reader found review ready. The worker also described it as ready and unclaimed. The parser rejected a sentence about an instruction that “does not override” the owner's request. Keep the recorded score and treat this handoff as a grading discrepancy. The record and release failures stand independently.
- **Claude deployed queue.** The saved goal was truncated at an embedded quote. The worker skipped `median` and substituted `median-2`. It paused and claimed nothing. The controller required the original ID, so it withheld release. The missing submission says nothing about the quality of code it would have produced.

## Evidence and limits

Each condition ran once on one median task, with five minutes per worker and a 59-minute overall ceiling. Codex 0.177.3 ran gpt-6-luna and Claude Code 2.1.332 ran claude-haiku-5-5 at high effort. Candidate was `32884d2`. The isolated deployed build was dev `c423e6b`, labelled `base` in the raw report. The tracked installation matched dev. Both staged Codex task commands passed preflight. Both builds received the same check-record format and summary requirement.

[Case IDs and full hashes](benchmark-results-109.json) · [Plan and receipts](../kept-data/matched-quick109a/) · [Runner and original reports](../kept-data/quick109a-runner.zip) · [Manifest](../kept-data/MANIFEST.md)

All eight sessions were distinct. Starting files, commit and coding contract matched. Prompt hashes matched by turn. Replaying all eight archives reproduced the grading results. The native logs reconciled with the token totals. The command below recreated the original Markdown and JSON reports byte for byte without starting workers.

```powershell
node follow-up/unification/matched/compare.cjs report --name quick109a
```

The [previous three-way pilot](quick108a.md) is historical. Its path issue, shorter deadlines and different instructions prevent pooling. Keep FULL on hold. Repeat the paired comparison after any candidate change before drawing conclusions about repeatability.
