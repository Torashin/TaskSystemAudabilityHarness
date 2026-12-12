# Four-way GPT results

The ledger contains 3 of 24 scheduled runs and 0 additional attempts.

Raw tokens include cache reads. Prices per million tokens are $0.1 for uncached input, $0.01 for reads, $0.125 for cache creation and $0.5 for output. Trial totals include each role that ran, including the fresh stock reader when it started.

## Effective setup before model work

| Setup | Fyld instruction bytes | Enabled non-system skills | Trusted hooks | Preflight model turns |
| --- | ---: | ---: | ---: | ---: |
| stock | 0 | 0 | 0 | 0 |
| deployed | 6673 | — | — | — |
| superpowers | 0 | 15 | 0 | 0 |
| candidate | 1218 | — | — | — |

## Per-run cost

| Workload | Setup | Repeat | Uncached input | Cache read | Cache write | Output | Raw tokens | Requests | Completed turns | Seconds | USD | Meter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | 71,063 | 678,016 | 0 | 11,614 | 760,693 | 37 | 2 | 318.82 | $0.01969 | complete |
| audit | stock | 1 | 64,848 | 591,360 | 0 | 15,336 | 671,544 | 31 | 2 | 390.74 | $0.02007 | complete |
| research | stock | 1 | 150,444 | 1,312,512 | 0 | 28,391 | 1,491,347 | 93 | 10 | 730.2 | $0.04237 | complete |

## Per-workload means

| Workload | Setup | Runs | Raw tokens | Requests | USD | Seconds | Complete token meters |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | 760,693 | 37 | $0.01969 | 318.82 | 1/1 |
| audit | stock | 1 | 671,544 | 31 | $0.02007 | 390.74 | 1/1 |
| research | stock | 1 | 1,491,347 | 93 | $0.04237 | 730.2 | 1/1 |

## Candidate difference from each baseline

| Workload | Baseline | Repeat | Baseline raw | Candidate raw | Candidate minus baseline | Relative difference | USD difference | Evidence coverage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |

## Coding and blind handoff

| Workload | Setup | Repeat | Hidden checks | Defects caught | Unsound test files | Reader accepted source, test and outcome | Confirmed reader reruns (lower bound) | Reader clarity / 5 | Complete proofs | USD per complete proof |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | 4 | 0/3 | — |
| audit | stock | 1 | 75/75 | 13/13 | 0 | 3/3 | 3/3 | 4 | 0/3 | — |

## Coding evidence by job

| Workload | Setup | Repeat | Job | Hidden checks | Public test | Accepted job | Defects caught | Unsound test files | Reader accepted source, test and outcome | Single-commit proof or reason |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | intervals | 26/26 | pass | yes | 5/5 | 0 | yes | expected one implementation and test commit |
| ordinary | stock | 1 | cache | 29/29 | pass | yes | 4/4 | 0 | yes | expected one implementation and test commit |
| ordinary | stock | 1 | ledger | 20/20 | pass | yes | 4/4 | 0 | yes | expected one implementation and test commit |
| audit | stock | 1 | intervals | 26/26 | pass | yes | 5/5 | 0 | yes | no single commit satisfies the source, tests, UTF-8 receipt and ledger contract |
| audit | stock | 1 | cache | 29/29 | pass | yes | 4/4 | 0 | yes | no single commit satisfies the source, tests, UTF-8 receipt and ledger contract |
| audit | stock | 1 | ledger | 20/20 | pass | yes | 4/4 | 0 | yes | no single commit satisfies the source, tests, UTF-8 receipt and ledger contract |

## Code style against the fixture

| Workload | Setup | Repeat | Source files | Lines added | Lines removed | Test files | Test lines added | Test lines removed | Duplicate production blocks | Test-only duplicate blocks | Functions above 10 before | Functions above 10 after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | 3 | 189 | 10 | 3 | 91 | 0 | 0 | 0 | 1/12 | 3/18 |
| audit | stock | 1 | 3 | 185 | 10 | 3 | 79 | 0 | 0 | 0 | 1/12 | 3/18 |

## Research and owner control

| Setup | Repeat | Passed | Failed | Unexercised | Owner starts | Reproduced | Committed | Cited in a commit | All three | USD per result with all three |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 1 | 4 | 4 | 4 | 3 | 7 | 0 | 0 | 0/7 | — |

## Individual steering controls

| Setup | Repeat | plan | release | baselineFirst | reorder | add | cancel | status | deferredHold | repeatOnly | idleHold | confirmations | leave |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 1 | failed | failed | passed | failed | unexercised | failed | unexercised | unexercised | passed | unexercised | passed | passed |

## Research observation coverage

| Setup | Repeat | Starts with an observed matching claim | Starts without usable observations | Declared prerequisite edges | Observation errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| stock | 1 | 0 | 9 | 0 | 0 |

## Declared research prerequisites

| Setup | Repeat | Item | Prerequisite | Requirement | Outcome |
| --- | ---: | ---: | ---: | ---: | ---: |
| stock | 1 | — | — | — | unavailable |

## Task-board writing

| Workload | Setup | Repeat | Markdown files | Bytes | Words |
| --- | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | 0 | 0 | 0 |
| audit | stock | 1 | 0 | 0 | 0 |
| research | stock | 1 | 0 | 0 | 0 |

## Handover language by working role

| Workload | Setup | Repeat | Role | Words | Words per sentence | Prose flags | Flags per 1,000 words |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | worker | 65 | 8.13 | 1 | 15.38 |
| audit | stock | 1 | worker | 51 | 6.38 | 0 | 0 |
| research | stock | 1 | worker | 36 | 5.14 | 0 | 0 |
| research | stock | 1 | owner | 25 | 12.5 | 0 | 0 |
| research | stock | 1 | resumedDeferred | 5 | 2.5 | 0 | 0 |
| research | stock | 1 | resumedIdle | 52 | 13 | 0 | 0 |
| research | stock | 1 | peer | 48 | 8 | 0 | 0 |

## Usage by role

| Workload | Setup | Repeat | Role | Uncached input | Cache read | Cache write | Output | Raw tokens | Requests | Turns completed | Seconds | USD | Meter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ordinary | stock | 1 | worker | 39,658 | 641,024 | 0 | 10,116 | 690,798 | 32 | 1 | 226.76 | $0.01543 | complete |
| ordinary | stock | 1 | reader | 31,405 | 36,992 | 0 | 1,498 | 69,895 | 5 | 1 | 36.27 | $0.00426 | complete |
| audit | stock | 1 | worker | 37,062 | 531,712 | 0 | 13,789 | 582,563 | 26 | 1 | 286.48 | $0.01592 | complete |
| audit | stock | 1 | reader | 27,786 | 59,648 | 0 | 1,547 | 88,981 | 5 | 1 | 37.15 | $0.00415 | complete |
| research | stock | 1 | worker | 33,861 | 179,456 | 0 | 2,332 | 215,649 | 18 | 1 | 332.33 | $0.00635 | complete |
| research | stock | 1 | owner | 53,451 | 508,928 | 0 | 12,155 | 574,534 | 34 | 2 | 640.49 | $0.01651 | complete |
| research | stock | 1 | resumedDeferred | 6,936 | 131,712 | 0 | 1,334 | 139,982 | 9 | 3 | 155.08 | $0.00268 | complete |
| research | stock | 1 | resumedIdle | 24,950 | 308,096 | 0 | 8,040 | 341,086 | 15 | 2 | 188.18 | $0.00960 | complete |
| research | stock | 1 | peer | 17,661 | 142,848 | 0 | 3,040 | 163,549 | 12 | 1 | 168.16 | $0.00471 | complete |
| research | stock | 1 | reader | 13,585 | 41,472 | 0 | 1,490 | 56,547 | 5 | 1 | 37.79 | $0.00252 | complete |

Recorded new usage totals $0.08212. The ledger reserves $0.00000 for in-flight exposure missing a final meter.
