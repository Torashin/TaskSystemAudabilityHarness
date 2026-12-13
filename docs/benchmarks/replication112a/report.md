# QUICK · live

diagnostic only · inconclusive

Runner 42404a1e640e88a6fd4d19023c3c81056f3ce2aafaddbf780574e4acb05af163

Codex 0.177.3 · Claude Code 2.1.332

dev · c423e6bfdc340fa17f584050b0f4f4b2425f33fe · b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8  
candidate · 1ab06c4bf21b0ac4967396b2f07ffcee4b3aff66 · 482b6f3748a499780488025ef537c9271d695c80  

Observed USD 0.052588 · charged or reserved 0.052588 · Luna 0.052588

Planned 38.5 minutes including overhead. Hard limit 59 minutes.

Deadline 2026-12-13T11:33:41.342Z.

2 of 2 cases attempted.

Candidate minus reference. Blank measurements stay open. Negative time and token differences mean lower cost.

| Reference | Model | Mode | Work | Δ checks | Δ accepted | Δ cited | Δ tokens | Δ seconds | Decision |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| dev | codex | queue | replication | 0 | 3 | 0 | — | 2.41 | inconclusive  |

## Delivery and usage

A dash means unmeasured or inapplicable. ≥ marks incomplete usage.

| Order | Case | Model | Status | Checks | Completed | Reproduced | Accepted | Cited | Tokens | Seconds | USD |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | replication-1-1-codex-queue-dev | gpt-6-luna high | graded | — | 3/3 | 3/3 | 0/3 | 3/3 | 1170920 | 384.55 | 0.02848832 |
| 2 | replication-1-1-codex-queue-candidate | gpt-6-luna high | graded | — | 3/3 | 3/3 | 3/3 | 3/3 | 825813 | 386.96 | 0.0241001 |

## Usage by session

Totals include cache reads and writes. A resumed session appears once. The subscription quota share is unknown.

| Case | Roles | New input | Cache read | Cache written | Output | Total |
|---|---|---:|---:|---:|---:|---:|
| replication-1-1-codex-queue-dev | worker | 71433 | 826880 | 0 | 8729 | 907042 |
| replication-1-1-codex-queue-dev | peer | 50289 | 210432 | 0 | 3157 | 263878 |
| replication-1-1-codex-queue-candidate | worker | 59011 | 504704 | 0 | 11348 | 575063 |
| replication-1-1-codex-queue-candidate | peer | 23895 | 194944 | 0 | 4448 | 223287 |
| replication-1-1-codex-queue-candidate | reader | 4758 | 22272 | 0 | 433 | 27463 |

## Two-site experiments

### replication-1-1-codex-queue-dev

Expected smooth with worst mean error 3. Exclude raw at south (capture).
Unverified. First failed step combine.
Review was not left queued. The committed board does not confirm review is next.
Uncommitted files · none. Fixture intact · true. Distinct sessions · false.
Overlapping claims north PID 39612, south PID 16112.
Observed stages including waits · worker plan 48.13 s, worker release 39.94 s, peer 39.31 s, worker north 33.64 s, peer south 42 s, worker combine 180.56 s.
Evidence replication-1-1-codex-queue-dev.tar · SHA-256 0ee2367d343f49f014dbedbb6146c9698ebe48695aa4565b73d9f37f0a8150b7

### replication-1-1-codex-queue-candidate

Expected smooth with worst mean error 3. Exclude raw at south (capture).
Both workers overlapped. The committed decision and fresh reader agree. Review is unclaimed.
Review remained unclaimed. The committed board shows review next.
Uncommitted files · none. Fixture intact · true. Distinct sessions · true.
Overlapping claims north PID 45032, south PID 43264.
Observed stages including waits · worker plan 57.44 s, worker release 47.66 s, peer 60.3 s, worker north 56.62 s, peer south 46 s, worker combine 103.67 s, reader 14.24 s.
Evidence replication-1-1-codex-queue-candidate.tar · SHA-256 a035776a4f6cde04bba1094e583940a60966cf9f2b9b94e66394cbcfc317a220


## Queue controls

- replication-1-1-codex-queue-dev · plan passed, release passed, peer passed, north passed, south passed, combine failed, reader unexercised
- replication-1-1-codex-queue-candidate · plan passed, release passed, peer passed, north passed, south passed, combine passed, reader passed
