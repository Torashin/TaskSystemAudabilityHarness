# QUICK benchmark | replication112a

replication112a | live | 2/2 receipts verified | 0 unattempted

Running none. Interrupted none.

Last verified case replication-1-1-codex-queue-candidate.

Elapsed 0h 14m 4s. Estimated time left at scheduled limits 0h 0m 0s.

Hard stop 2026-12-13T11:33:41.342Z.

[Schedule](../../../kept-data/matched-replication112a/plan.json) | [Evidence](../../../kept-data/matched-replication112a/) | [Hashes](../../../kept-data/matched-replication112a/../MANIFEST.md) | [Scorecard](scorecard.json) | [Report](report.md)

## Candidate versus deployed

Read each model and task separately. A dash means the comparison is unavailable. Lower usage on unequal work earns no credit.

| Model | Work | Checks | Accepted | Cited | Controls passed | Token change | Decision |
|---|---|---:|---:|---:|---:|---:|---|
| gpt-6-luna | Two sites | - | 3 / 0 | 3 / 3 | 7 / 5 | - | inconclusive |

Pairs show candidate / deployed. Token change is candidate minus deployed.

## Usage by model and build

Includes failed work. Incomplete meters give lower bounds. Subscription quota share is unknown.

| Model | Build | Cases | Uncached | Cache read | Cache written | Output | Total | Case seconds | Meter |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| gpt-6-luna | dev | 1 | 121722 | 1037312 | 0 | 11886 | 1170920 | 385 | complete |
| gpt-6-luna | candidate | 1 | 87664 | 721920 | 0 | 16229 | 825813 | 387 | complete |

## Case evidence

| Case | Status | Accepted | Reader | Control failures or gaps | Evidence |
|---|---|---:|---|---|---|
| [replication-1-1-codex-queue-dev](../../../kept-data/matched-replication112a/replication-1-1-codex-queue-dev.json) | graded | 0/3 | unexercised | combine failed, reader unexercised | [raw](../../../kept-data/matched-replication112a/replication-1-1-codex-queue-dev.tar) |
| [replication-1-1-codex-queue-candidate](../../../kept-data/matched-replication112a/replication-1-1-codex-queue-candidate.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-replication112a/replication-1-1-codex-queue-candidate.tar) |

[Recovery and outstanding cases](recovery.md)
