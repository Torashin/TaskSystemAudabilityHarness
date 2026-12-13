# What the comparison actually measured

[Assessment](README.md) · [Case key](cases.md) · [Chart interpretation](audit.md) · [Original dashboard](../benchmark-dashboard.md)

## Integrity and scope

- The closed plan names c423e6bfdc340fa17f584050b0f4f4b2425f33fe (D, dev) and 1ab06c4bf21b0ac4967396b2f07ffcee4b3aff66 (C). Git resolves their harness trees to b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8 and 482b6f3748a499780488025ef537c9271d695c80. The current branch name does not identify a product. The roster was gpt-6-luna and claude-haiku-5-5, high effort, client versions 0.177.3 and 2.1.332.
- On the retained checkout, `node follow-up/unification/matched/compare.cjs status --name coordination112b` found 52 of 76, none running or interrupted without a receipt. Permanent stop. The owner kept case 52's spend stop at $0.55244691 on a $0.55 allowance. Include the charge and both attempts in accounting. Exclude **both** #51 and #52 from comparative estimates. Do not impute the 24 unattempted cases. Missing pairs per client are recovery, ETL, research, migration, backup and replication. Different checkpoints inherit previous work.
- `node tools/audit-matched.cjs coordination112b` (also called via its exported audit function) matched 52 archives and 89 distinct usage sessions. The [auditor](../../tools/audit-matched.cjs) checks manifest and receipt hashes, row projection, model identities, usage parts, prompt hashes and published session totals. It sums Codex request deltas against cumulative totals. For Claude it uses the last model total and, on cuts, adds unique later message usage by ID. Multiple roles may share one session. It checks selected Git and grader facts, including site arithmetic, control files and official public tests. It does **not** certify every reader claim, the causal meaning of a check, all research computations or correctness of the test oracle.
- Separately, in memory, we hashed the 52 archives and 185 prompt texts, decoded 98 role streams (12,009 events including 926 Codex command events and 1,032 Claude tool-use blocks), compared all 13 final reader answers with retained results and walked all 52 archived Git HEAD trees. We inflated loose objects, verified their Git IDs, followed tree entries, and recomputed SHA-256 of the named result for every HEAD ledger row with a result. **48/48 matched** and #7's nine declared inputs matched too. This is conditional on a committed row existing. It omits unpublished work by construction. In 14 archives HEAD was still the initial commit. See [public case review](coding.md) for the difference between submitted files and a committed handover.
- [Case 5 recovery](../../tools/regrade-112.cjs) joins the original failed grader to its hashed correction. No second worker ran. It restores successful edits, 75/75, 12/13 faults and three accepted jobs, retaining the reserve and the original error. Seven rows (#13, 14, 21, 30, 35, 36, 51) have an original infrastructure status and a controller amendment to timeout. These and eleven other controller cuts are included with incomplete usage. [Local recovery instructions](../benchmark-recovery.md) describe the archives. Original and amended views answer different questions.
- Recomputed all **394** non-null case differences as candidate minus reference, including the last diagnostic pair. Replaying [score](../../follow-up/unification/matched/scorecard.cjs#L91) with plan.json and the 52 reconciled rows reproduced all 38 scheduled comparison objects, four mode decisions, spend and hold. For replay, remove schedule keys from each reconciled row except id, provider and order, then pass the rows to score. The prospective flags use asymmetric gates. Candidate noncompliance can hold a pair, reference failure can make it inconclusive. A blank issues array does not imply success. The schedule overwrites the boolean three-job edit-order field with a case number. Inspect edits and compliance separately. This tests consistency. We did not rerun the sandboxes.

## Delivery and uncertainty

Valid here means both attempts have usable comparative receipts. It includes failed attempts and interrupted cases. It does not imply two correct outputs or complete meters. Checks and requested units below are pooled within each row.

| Client and mode | Pairs | Completed D → C | Accepted D → C | Passed D → C |
|---|---:|---:|---:|---:|
| Codex coding | 7 | 9 → 9 | 4 → 4 of 9 | 217 → 222 of 273 |
| Codex queue | 6 | 12 → 9 | 9 → 6 of 24 | 22 → 26 of 69 |
| Claude coding | 6 | 8 → 8 | 4 → 5 of 8 | 220 → 221 of 232 |
| Claude queue | 6 | 12 → 13 | 8 → 9 of 24 | 36 → 33 of 69 |

Candidate had more accepted units on 1 Codex pair, tied 9 (7 both zero) and lost 3. On Claude the counts are 2, 8 (5 both zero), 2. All requested units were accepted in 3 → 2 Codex cases and 3 → 5 Claude cases. Any acceptance occurred in 5 → 4 and 5 → 6. Pooling clients only to expose weighting, the unit total is 25 → 24 of 65, while fully accepted cases go 6 → 7 of 25. One job can move a one-job workload by 100 points. Claude's 12.33-point equal-workload gain includes 10 points from maintenance alone and 5 from second replication averaged with the first. Remove maintenance and the residual is +2.59 points across nine workloads. Codex loses 5 points from replication, 5 from recovery, 1.67 from research and gains 2 from steering. Outcomes change meaning with the denominator.

Only eight pairs break a tie on accepted count. Even treating them as independent fair signs for illustration, three or fewer wins or the symmetric opposite has probability 186/256 = 0.727. This is not a calibrated treatment test. The study stopped, reused fixtures, inherited earlier outputs and changed its runner. Only two comparisons support the official efficiency contrast. No practical equivalence, model interaction or fleet-wide change can be inferred.

## Viewer reconstruction

We independently computed the following means from scorecard rows, then checked them against [explain and samples](../../tools/benchmark-viewer/explain.cjs#L140), [pairedMeans and chart getters](../../tools/benchmark-viewer/public/performance.js#L3) and the [viewer guide](../../tools/benchmark-viewer/README.md). Form each valid dev/candidate pair, keep only finite eligible values on both sides for that chart, average ratios within each work name, then average names equally per model. DAG checkpoints share a name, as do repeat prompts. P/W counts contributing pairs and distinct workloads. Rounding below is for display.

| Chart and field definition | Codex D → C | P/W | Claude D → C | P/W |
|---|---:|---:|---:|---:|
| Accepted jobs · accepted / requested | 38.33 → 28.67% | 13/10 | 32.67 → 45.00% | 12/10 |
| Handover clarity · reader.clarity else grade.readerClarity, 1–5 | 3.50 → 4.00 | 2/2 | unavailable | 0/0 |
| Research traceability · grade.evidence.allThree / requested | 83.33 → 66.67% | 1/1 | 66.67 → 50.00% | 1/1 |
| Tokens per accepted job · eligible pair only, all roles | 493,906 → 150,656 | 1/1 | 565,556 → 443,063 | 1/1 |
| Seeded defects · caught / grade.defectsTotal or mutant count | 74.10 → 96.67% | 2/2 | 46.15 → 100% | 2/2 |
| Checks passed · checks / possible | 83.68 → 85.00% | 7/6 | 94.47 → 94.87% | 6/6 |
| Coordination · passed / scheduled | 33.93 → 29.96% | 6/4 | 59.92 → 47.92% | 6/4 |
| Source lines · stats.lines | 764.50 → 614 | 5/4 | 1,029.75 → 1,010 | 4/4 |
| Duplicated lines · stats.duplicated | 20 → 21.50 | 5/4 | 22 → 28.50 | 4/4 |
| Total tokens per case · both meters complete | 602,793 → 325,709 | 6/6 | 1,183,560 → 1,103,472 | 6/5 |
| Elapsed seconds · case elapsed here | 348.39 → 316.89 | 13/10 | 509.54 → 475.33 | 12/10 |

Codex passes more individual controls, yet loses the coordination chart. Each 18-step steering round outweighs a seven-step site or recovery round in pooled counts. Among reached checks, Codex is 22/28 → 26/32 and Claude 36/39 → 33/38. Unexercised counts are 41 → 37 and 30 → 31. Both denominators matter because a failure can prevent later steps. For coding, passing two extra DAG checks in #16 masks two fewer core passes (5 → 3 of 12). Lines include fixture and test code. In #33–34 the entire 41-line difference is tests. Duplicate counts rose on both clients. Neither measure establishes simplicity. See [writing and evidence](audit.md) for the rating error and missingness.

## Cost accounting

All attempts, including #51–52, sum to **at least 79,980,651** raw tokens. There are 33 complete meters (Codex 9 D and 8 C, Claude 7 D and 9 C), 18 controller cuts and one spend stop. Raw totals include cache reads, writes, fresh input and output. They are not prices, quota, compute or time. The recorded reserve-inclusive spend field is 15.375504645 in controller units. It includes charges where actual usage is unknown. Elapsed case sums omit setup gaps between attempts. Campaign elapsed was 9h 19m 54s.

| All 13 attempts per cell | Fresh | Read | Written | Output | Total minimum | Seconds |
|---|---:|---:|---:|---:|---:|---:|
| Codex D | 1,100,938 | 12,724,224 | 0 | 194,429 | 14,019,591 | 4,718 |
| Codex C | 942,810 | 7,910,912 | 0 | 162,155 | 9,015,877 | 4,277 |
| Claude D | 1,032 | 28,466,064 | 1,446,531 | 338,632 | 30,252,259 | 6,446 |
| Claude C | 860 | 25,292,882 | 1,092,367 | 306,815 | 26,692,924 | 6,058 |

**Where the apparent 8,563,049 difference comes from.** These are differences of recorded numbers. Subtracting two lower bounds gives no bound on the true difference.

| Mutually exclusive pairs | Count | D | C | D minus C |
|---|---:|---:|---:|---:|
| Official comparable work | 2 | 2,190,575 | 1,479,845 | 710,730 |
| Both complete, different work or failed conditions | 10 | 8,961,214 | 7,507,468 | 1,453,746 |
| At least one incomplete, valid comparisons | 13 | 26,884,945 | 22,923,775 | 3,961,170 |
| Excluded pair | 1 | 6,235,116 | 3,797,713 | 2,437,403 |

Only **8.3%** of that arithmetic gap sits in the eligible bucket. A different cut of the 25 valid pairs assigns 4,170,957 of 6,125,646 to five pairs with **less** accepted candidate work. In three pairs with more accepted work C used 840,724 more recorded tokens. The twelve zero-zero ties account for 3,447,601 of the gap. These partitions overlap the meter breakdown. They cannot identify the causal contribution of stopping early.

[The scorer](../../follow-up/unification/matched/scorecard.cjs#L43) requires both sides eligible, compliant, complete, fully accepted and matched on counts of checks, possible, caught, cited, reproduced and controls. It withholds token and worker differences otherwise. It does not prove equality of residual risk, per-control identity or verification depth.

- **#31 → #32** saved 343,250 (69.5%) and 138 seconds on the same 39 checks. Cache reads declined 340,096, fresh input **rose** 3,647 and output fell 6,801. The targeted migration probe found different defects on the two sides. The smaller solution did less checking of preserved constraints. Substantial observed economy on the measured task, uncertain equal quality beyond it.
- **#4 → #3** saved 367,480 (21.7%) but took 26 seconds longer. Worker −460,374, peer +93,001, reader −107. Cache reads account for 331,021 of the difference. The ready board was correct on the first candidate publication. The deployed run also recomputed more. This is the strongest example of removing avoidable publication work. No experiment isolates its price.
- **Counterexamples.** #2 omitted the dependent site work, #39 stalled at a claim, #19 stopped earlier in the script and #50 inherited an unchanged snapshot. #26's owner did extra work. #6 spent more and produced stronger tests. Among valid Claude coding pairs the minimum rises from 13,925,215 to 15,724,548 while the queue minimum falls from 10,091,928 to 7,170,663. There is no general savings rate.

## Pair ledger

D first even when C ran first. Suffixes mean checkpoint.repeat. The fourth column is coding checks or queue controls. ≥ denotes an incomplete meter. Last line for accounting only.

| D / C case | Client · work | Accepted D / C | Pass D / C | Tokens D / C | Seconds D / C |
|---|---|---:|---:|---:|---:|
| 1 / 2 | codex · replication 1.1 | 0 / 0 of 3 | 5 / 0 of 7 | ≥1,606,449 / 230,903 | 459 / 180 |
| 4 / 3 | claude · replication 1.1 | 3 / 3 of 3 | 7 / 7 of 7 | 1,696,669 / 1,329,189 | 251 / 277 |
| 5 / 6 | claude · ordinary75 1.1 | 3 / 3 of 3 | 75 / 75 of 75 | 1,609,633 / 2,244,848 | 307 / 351 |
| 8 / 7 | codex · ordinary75 1.1 | 3 / 3 of 3 | 75 / 75 of 75 | 1,135,138 / 990,605 | 391 / 445 |
| 10 / 9 | codex · interactive 1.1 | 0 / 0 of 5 | 3 / 6 of 18 | ≥1,367,722 / 622,168 | 346 / 344 |
| 11 / 12 | claude · interactive 1.1 | 1 / 0 of 5 | 7 / 6 of 18 | ≥1,670,961 / 776,212 | 368 / 271 |
| 14 / 13 | claude · dag_execution 1.1 | 0 / 0 of 1 | 31 / 31 of 33 | ≥2,767,360 / ≥3,299,539 | 766 / 764 |
| 15 / 16 | codex · dag_execution 1.1 | 0 / 0 of 1 | 16 / 18 of 33 | 1,348,370 / ≥1,820,069 | 631 / 720 |
| 17 / 18 | codex · recovery 1.1 | 1 / 0 of 2 | 0 / 0 of 7 | 372,462 / ≥389,007 | 180 / 180 |
| 20 / 19 | claude · recovery 1.1 | 0 / 0 of 2 | 2 / 0 of 7 | 1,549,001 / 781,947 | 345 / 181 |
| 21 / 22 | claude · etl_pipeline 1.1 | 0 / 0 of 1 | 35 / 36 of 41 | ≥3,301,403 / 2,936,694 | 740 / 656 |
| 24 / 23 | codex · etl_pipeline 1.1 | 0 / 0 of 1 | 38 / 39 of 41 | 271,251 / 207,525 | 167 / 176 |
| 26 / 25 | codex · research 1.1 | 5 / 4 of 6 | 4 / 7 of 12 | ≥3,602,602 / ≥1,540,679 | 855 / 846 |
| 27 / 28 | claude · research 1.1 | 4 / 3 of 6 | 10 / 7 of 12 | 2,827,938 / ≥1,929,233 | 813 / 866 |
| 30 / 29 | claude · database_migration 1.1 | 1 / 1 of 1 | 39 / 39 of 39 | ≥3,247,323 / 4,119,559 | 720 / 575 |
| 31 / 32 | codex · database_migration 1.1 | 1 / 1 of 1 | 39 / 39 of 39 | 493,906 / 150,656 | 263 / 125 |
| 33 / 34 | codex · file_backup 1.1 | 0 / 0 of 1 | 21 / 21 of 32 | 687,582 / 306,656 | 324 / 197 |
| 36 / 35 | claude · file_backup 1.1 | 0 / 0 of 1 | 28 / 28 of 32 | ≥2,667,126 / ≥2,800,916 | 740 / 742 |
| 37 / 38 | claude · replication 1.2 | 0 / 3 of 3 | 7 / 7 of 7 | 1,537,797 / 1,702,207 | 215 / 253 |
| 40 / 39 | codex · replication 1.2 | 3 / 0 of 3 | 7 / 2 of 7 | 931,131 / ≥599,006 | 310 / 300 |
| 42 / 41 | codex · maintenance 1.1 | 0 / 0 of 1 | 12 / 12 of 12 | 249,515 / 127,062 | 70 / 92 |
| 43 / 44 | claude · maintenance 1.1 | 0 / 1 of 1 | 12 / 12 of 12 | 332,370 / 322,992 | 87 / 82 |
| 46 / 45 | claude · interactive 1.2 | 0 / 0 of 5 | 3 / 6 of 18 | 809,562 / 651,875 | 321 / 272 |
| 47 / 48 | codex · interactive 1.2 | 0 / 2 of 5 | 3 / 11 of 18 | ≥1,174,098 / ≥1,859,790 | 365 / 608 |
| 49 / 50 | codex · dag_execution 2.1 | 0 / 0 of 1 | 16 / 18 of 41 | 779,365 / 171,751 | 359 / 65 |
| 52 / 51 | claude · dag_execution 2.1 | 0 / 0 of 1 | 37 / 37 of 41 | ≥6,235,116 / ≥3,797,713 | 774 / 769 |
