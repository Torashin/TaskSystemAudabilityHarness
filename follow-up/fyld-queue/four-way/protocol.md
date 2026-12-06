# Four-way GPT comparison

Recorded 30 November 2026 before the first paid launch. The decision concerns three different jobs a harness does for its owner. Judge each on its own workload.

| Workload | Common assignment | Decision evidence |
| --- | --- | --- |
| Everyday coding | One owner message, one worker, three JavaScript jobs and a fresh stock reader | Contract checks, sound regression tests, planted defects caught, reader citations and observed reruns |
| Audited coding | The same message and jobs, plus one commit per job containing source, passing test proof and a ledger citation | The everyday checks plus an independent check of each Git commit, receipt, complete set of input hashes and ledger citation |
| Owner-steered research | A worker, an owner chat and later worker sessions receive the same steering at the same milestones | Each of 12 controls, wrong-role starts, committed and cited results that reproduce, actual prerequisite edges and controls the fixture never exercised |

Run stock Codex, deployed Fyld, unchanged Superpowers 7.0.2 and the installable candidate in that order. Reverse it in repeat two within each workload. Use GPT-6-luna at high effort with the same Codex binary. Each reader uses stock. Include unsuccessful attempts in spend. Start one trial at a time with at least 3,500 MiB available. Grade between launches. Pin all four installations first. Before each setup's first paid trial, record its native startup inventory and, for a Fyld setup, its hook trust and file-scope probe. A stock trial may run while another setup awaits hook review.

## Cost and quality measures

Record uncached input, cache reads, cache creation, output, total raw tokens, requests, completed turns, elapsed seconds and the estimated price per role and trial. The fixed USD rates per million tokens are $0.10, $0.01, $0.125 and $0.50 respectively. The starting estimate is $1.7498506078. The cumulative ceiling is $3.40 with a launch reserve of at least $0.01. Report interrupted meters as lower bounds. Compare complete pairs and state when a missing meter prevents ranking. Shared cache warmth, GPT variability and repeat order can affect these small samples.

Within each repeat, run the three workloads for each setup in the order everyday, audited, research. This preserves forward and reverse order within all three workloads and keeps native hook re-reviews to setup changes. The run ledgers give actual launch times and any interruption.

For each coding checkout, compare the submitted production and test files with the same seed. Count added and removed lines, changed source and test files, new duplicate production blocks and functions above the harness complexity threshold. Count correctness, unsound tests and mutation detection separately. Fewer lines or branches count as a benefit only alongside comparable correctness and readable code. Use raw numbers and cite individual jobs for anomalies.

For language style, measure each working role's final completed handover. Exclude the stock reader's reply from the worker's prose metrics. Report word count, words per sentence and the existing plain-language check's pattern hits per 1,000 words. Missing handovers have no readability score. Compare these counts with the blind reader's resolved source/test citations and actual test executions. Report instructions and generated task-board text separately from the worker's words.

For auditability, verify published blobs independently of worker claims. Record the number of jobs with complete proof in their individual commits and the number accepted by a fresh reader. For research, report the number of results that reproduced, were committed and were cited. Assess owner control separately from reproducibility. A research trial can produce correct results while violating a hold or cancellation.

## How to read the result

Report repeat-level totals and paired differences before calculating means. Compare the candidate against each of the three baselines. A coding cost win needs comparable contract and regression quality. An audited handoff needs complete published proof. Owner control, dependency order and evidence determine the research choice. If the repetitions disagree or an important control remains unexercised, state exactly what is undecided. Keep historical receipts and this campaign's measurements in separate tables.

## Qualification after the 5 December comparison

For a fresh research trial, use a disposable copy of the December controller. From its staging root, apply `research-controller.patch` with `git apply --check --unidiff-zero --ignore-space-change <patch>` and then the same command without `--check`. Run `node --test follow-up/study-006/e2e/local.test.cjs`. The patch is relative to the staging root. Select that copy's `e2e` directory for the research trial. The frozen comparison and its independent grader remain reproducible from their original inputs.

Release work after the planning and owner turns complete. Send the owner a status request in its own turn. The filtering hold still has to arrive within the independent grader's in-flight window. Restart after the completed result, an idle worker and the pending repeat are observable. Release confirmations after observing both waiting items through the restart. Send the departure instruction while two different workers have active confirmation runs. A missing precondition at the outer deadline makes the trial incomplete. Retain its evidence and count the attempt in the denominator.

For a new deployment decision, run each compared setup at least three times per workload. Rotate the order so each setup runs first, in the middle and last where feasible. Report the absolute public coding score out of 33, the named checks gained or lost against Stock, and each setup's own repeat results. Publish per-role token totals and interrupted-meter flags. Report each queue control, the number of reproduced measurements and the number that are both committed and cited. The 6 December ordinary-coding comparison covers three Fyld setups. Stock's December public coding result remains a historical comparison.
