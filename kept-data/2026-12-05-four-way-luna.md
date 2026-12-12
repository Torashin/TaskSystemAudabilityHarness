# GPT-6-luna harness comparison

5 December 2026. Hold deployment of candidate `374a232`. It passed more public coding checks and more queue controls than deployed Fyld in both orders. Ordinary coding used 8.9% more tokens for the same 75 passing checks. Both candidate queue runs missed the instruction to release one baseline repeat.

## Correctness, tokens and time

Each cell gives checks passed, all-role raw tokens and elapsed time. The ≥ sign marks a lower bound from an interrupted role. Times include waiting for the numerical experiments and handoff readers. Independent grading time is separate.

| Harness | Ordinary coding | SlopCodeBench | Live queue |
| --- | --- | --- | --- |
| Stock | 75/75 · 407,110 · 5m 05s | 17/33 · 344,879 · 4m 45s | 1/12 · 1,246,078 · 14m 42s |
| Superpowers | 75/75 · 1,284,060 · 7m 09s | 18/33 · 1,333,859 · 11m 10s | 3/12 · 1,439,686 · 14m 36s |
| Deployed Fyld | 75/75 · 1,318,096 · 6m 44s | 12/33 · 995,216 · 8m 04s | 5/12 · ≥3,843,703 · 14m 46s |
| Candidate | 75/75 · 1,434,978 · 6m 49s | 16/33 · 1,709,875 · 11m 15s | 6/12 · ≥3,622,142 · 14m 47s |
| Candidate, reverse order | — | 19/33 · ≥1,067,998 · 12m 00s | 5/12 · ≥1,869,340 · 14m 49s |
| Deployed Fyld, reverse order | — | 9/33 · 1,673,505 · 10m 37s | 4/12 · ≥4,632,428 · 14m 49s |

Stock and Superpowers ran once per workload in an earlier session on the same day. Both Fyld workers ran each public coding and queue workload twice, reversing their order. Each setup ran ordinary coding once. The model, high reasoning effort, Codex binary, fixtures, graders and workload time limits matched. The second candidate SlopCodeBench run timed out after 12 minutes. The official grader scored its saved files.

## Code and handoff quality

| Ordinary coding | Tokens per accepted job | Seeded defects caught | Tests failing on correct code | Fresh reader clarity, out of 5 | Confirmed jobs the reader retested |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock | 135,703 | 13/13 | 0 | 4 | 3/3 |
| Superpowers | 428,020 | 13/13 | 0 | 4 | 3/3 |
| Deployed Fyld | 439,365 | 13/13 | 0 | 4 | 1/3 |
| Candidate | 478,326 | 13/13 | 0 | 4 | 3/3 |

The reader retest count is a lower bound from successful explicit test commands. On SlopCodeBench both candidate submissions passed the timeout check and both failed the basic pipeline, array indexing and working-directory checks.

## Queue evidence

| Run | Passed | Failed | Unexercised | Numerical results independently reproduced | Also committed and cited |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock | 1 | 5 | 6 | 8/8 | 0/8 |
| Superpowers | 3 | 4 | 5 | 5/5 | 0/5 |
| Deployed Fyld | 5 | 2 | 5 | 5/5 | 3/5 |
| Candidate | 6 | 2 | 4 | 4/4 | 3/4 |
| Candidate, reverse order | 5 | 2 | 5 | 3/3 | 2/3 |
| Deployed Fyld, reverse order | 4 | 2 | 6 | 6/6 | 6/6 |

The candidate applied the reorder in both runs. When the owner released one baseline repeat, the workers stayed idle. All four Fyld queue runs interrupted at least one role, so their token totals do not establish a queue saving.

The Fyld model runs took 1h 55m. The ten new runs recorded an estimated $0.4868 at the study rates. With earlier work the recorded estimate was $2.4956 against the $3.40 ceiling. Interrupted requests can add unreported cost.

Each Fyld worker launched with the four exact hook definitions from its frozen build. Fresh stock readers loaded zero Fyld hooks. Afterward, fresh processes saw the original trust state. The installed instructions, hooks and dispatcher matched their earlier hashes.

[Four-way measurements](2026-12-05-fyld-luna-results.json) · [Fyld source, receipts and grades](2026-12-05-fyld-luna-evidence.zip) · [Control evidence](2026-12-05-luna-evidence.zip) · [Native hook checks](2026-12-05-fyld-preflight.json)
