# FULL benchmark | coordination112a

coordination112a | live | 3/76 receipts verified | 73 unattempted

Running none. Interrupted none.

Last verified case replication-1-1-claude-queue-candidate.

Elapsed 0h 19m 0s. Estimated time left at scheduled limits 18h 26m 45s.

Hard stop 2026-12-14T10:49:23.814Z.

infrastructure evidence for replication-1-1-claude-queue-candidate

[Schedule](../../../kept-data/matched-coordination112a/plan.json) | [Evidence](../../../kept-data/matched-coordination112a/) | [Hashes](../../../kept-data/matched-coordination112a/../MANIFEST.md) | [Scorecard](scorecard.json) | [Report](report.md)

## Candidate versus deployed

Read each model and task separately. A dash means the comparison is unavailable. Lower usage on unequal work earns no credit.

| Model | Work | Checks | Accepted | Cited | Controls passed | Token change | Decision |
|---|---|---:|---:|---:|---:|---:|---|
| gpt-6-luna | Two sites | - | 3 / 3 | 3 / 3 | 7 / 7 | -718577 | improved |
| claude-haiku-5-5 | Two sites | - | 0 / - | 0 / - | 0 / - | - | inconclusive |

Pairs show candidate / deployed. Token change is candidate minus deployed.

## Usage by model and build

Includes failed work. Incomplete meters give lower bounds. Subscription quota share is unknown.

| Model | Build | Cases | Uncached | Cache read | Cache written | Output | Total | Case seconds | Meter |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| gpt-6-luna | dev | 1 | 165544 | 1272704 | 0 | 13595 | 1451843 | 395 | complete |
| gpt-6-luna | candidate | 1 | 128811 | 592000 | 0 | 12455 | 733266 | 330 | complete |
| claude-haiku-5-5 | candidate | 1 | 0 | 0 | 0 | 0 | 0 | 0 | partial |

## Case evidence

| Case | Status | Accepted | Reader | Control failures or gaps | Evidence |
|---|---|---:|---|---|---|
| [replication-1-1-codex-queue-dev](../../../kept-data/matched-coordination112a/replication-1-1-codex-queue-dev.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112a/replication-1-1-codex-queue-dev.tar) |
| [replication-1-1-codex-queue-candidate](../../../kept-data/matched-coordination112a/replication-1-1-codex-queue-candidate.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112a/replication-1-1-codex-queue-candidate.tar) |
| [replication-1-1-claude-queue-candidate](../../../kept-data/matched-coordination112a/replication-1-1-claude-queue-candidate.json) | infrastructure | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112a/replication-1-1-claude-queue-candidate.tar) |

[Recovery and outstanding cases](recovery.md)
