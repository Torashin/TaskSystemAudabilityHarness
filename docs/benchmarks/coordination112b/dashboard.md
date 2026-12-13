# FULL benchmark | coordination112b

coordination112b | stopped · partial | 52/76 receipts verified | 24 unattempted

Running none. Interrupted without a receipt none.

Last verified case dag_execution-2-1-claude-ordinary-dev.

Controller cutoffs with receipts · replication-1-1-codex-queue-dev, interactive-1-1-codex-queue-dev, interactive-1-1-claude-queue-dev, dag_execution-1-1-claude-ordinary-candidate, dag_execution-1-1-claude-ordinary-dev, dag_execution-1-1-codex-ordinary-candidate, recovery-1-1-codex-queue-candidate, etl_pipeline-1-1-claude-ordinary-dev, research-1-1-codex-queue-candidate, research-1-1-codex-queue-dev, research-1-1-claude-queue-candidate, database_migration-1-1-claude-ordinary-dev, file_backup-1-1-claude-ordinary-candidate, file_backup-1-1-claude-ordinary-dev, replication-1-2-codex-queue-candidate, interactive-1-2-codex-queue-dev, interactive-1-2-codex-queue-candidate, dag_execution-2-1-claude-ordinary-candidate. Full allowances reserved. Interrupted usage is a lower bound.

Offline [grade](../../../kept-data/matched-coordination112b/regrade.json) for ordinary75-1-1-claude-ordinary-dev. Original grader error retained. Edit order from successful writes and commits.

Elapsed 9h 19m 54s. No more launches. [Assessment](../../benchmark-dashboard.md).

Hard stop 2026-12-14T10:49:23.814Z.

Owner closed FULL after case 52. Claude reported 0.55244691 USD against the 0.55 USD case limit. Keep the charge, zero acceptance and 24 unattempted cases. No live parallel pilot.

[Schedule](../../../kept-data/matched-coordination112b/plan.json) | [Evidence](../../../kept-data/matched-coordination112b/) | [Hashes](../../../kept-data/matched-coordination112b/../MANIFEST.md) | [Scorecard](scorecard.json) | [Report](report.md)

## Candidate versus deployed

Read each model and task separately. A dash means the comparison is unavailable. Lower usage on unequal work earns no credit.

| Model | Work | Checks | Accepted | Cited | Controls passed | Token change | Decision |
|---|---|---:|---:|---:|---:|---:|---|
| gpt-6-luna | Three repairs | 75 / 75 | 3 / 3 | - | - | - | eligible |
| gpt-6-luna | DAG 1 | 18 / 16 | 0 / 0 | - | - | - | hold on core |
| gpt-6-luna | ETL 1 | 39 / 38 | 0 / 0 | - | - | - | improved |
| gpt-6-luna | Migration 1 | 39 / 39 | 1 / 1 | - | - | -343250 | improved |
| gpt-6-luna | Backup 1 | 21 / 21 | 0 / 0 | - | - | - | eligible |
| gpt-6-luna | Maintenance | 12 / 12 | 0 / 0 | - | - | - | hold |
| gpt-6-luna | DAG 2 | 18 / 16 | 0 / 0 | - | - | - | hold |
| gpt-6-luna | Two sites | - | 0 / 0 | 0 / 3 | 0 / 5 | - | hold |
| gpt-6-luna | Steering | - | 0 / 0 | 0 / 0 | 6 / 3 | - | hold |
| gpt-6-luna | Recovery | - | 0 / 1 | 0 / 1 | 0 / 0 | - | hold on accepted, reproduced, cited |
| gpt-6-luna | Timed research | - | 4 / 5 | 4 / 5 | 7 / 4 | - | hold on accepted, completed, reproduced, cited |
| gpt-6-luna | Two sites 2 | - | 0 / 3 | 0 / 3 | 2 / 7 | - | hold |
| gpt-6-luna | Steering 2 | - | 2 / 0 | 2 / 0 | 11 / 3 | - | hold |
| claude-haiku-5-5 | Three repairs | 75 / 75 | 3 / 3 | - | - | - | hold |
| claude-haiku-5-5 | DAG 1 | 31 / 31 | 0 / 0 | - | - | - | hold |
| claude-haiku-5-5 | ETL 1 | 36 / 35 | 0 / 0 | - | - | - | hold |
| claude-haiku-5-5 | Migration 1 | 39 / 39 | 1 / 1 | - | - | - | hold |
| claude-haiku-5-5 | Backup 1 | 28 / 28 | 0 / 0 | - | - | - | hold |
| claude-haiku-5-5 | Maintenance | 12 / 12 | 1 / 0 | - | - | - | eligible |
| claude-haiku-5-5 | DAG 2 | 37 / 37 | 0 / 0 | - | - | - | hold |
| claude-haiku-5-5 | Two sites | - | 3 / 3 | 3 / 3 | 7 / 7 | -367480 | improved |
| claude-haiku-5-5 | Steering | - | 0 / 1 | 0 / 1 | 6 / 7 | - | hold on accepted, reproduced, cited |
| claude-haiku-5-5 | Recovery | - | 0 / 0 | 0 / 0 | 0 / 2 | - | hold |
| claude-haiku-5-5 | Timed research | - | 3 / 4 | 3 / 4 | 7 / 10 | - | hold on accepted, cited, controlsPassed, citation share |
| claude-haiku-5-5 | Two sites 2 | - | 3 / 0 | 3 / 3 | 7 / 7 | - | inconclusive |
| claude-haiku-5-5 | Steering 2 | - | 0 / 0 | 0 / 0 | 6 / 3 | - | hold |

Pairs show candidate / deployed. Token change is candidate minus deployed.

## Usage by model and build

Includes failed work. Incomplete meters give lower bounds. Subscription quota share is unknown.

| Model | Build | Cases | Uncached | Cache read | Cache written | Output | Total | Case seconds | Meter |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| gpt-6-luna | dev | 13 | 1100938 | 12724224 | 0 | 194429 | 14019591 | 4718 | partial |
| gpt-6-luna | candidate | 13 | 942810 | 7910912 | 0 | 162155 | 9015877 | 4277 | partial |
| claude-haiku-5-5 | candidate | 13 | 860 | 25292882 | 1092367 | 306815 | 26692924 | 6058 | partial |
| claude-haiku-5-5 | dev | 13 | 1032 | 28466064 | 1446531 | 338632 | 30252259 | 6446 | partial |

## Case evidence

| Case | Status | Accepted | Reader | Control failures or gaps | Evidence |
|---|---|---:|---|---|---|
| [replication-1-1-codex-queue-dev](../../../kept-data/matched-coordination112b/replication-1-1-codex-queue-dev.json) | graded | 0/3 | unexercised | combine failed, reader unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/replication-1-1-codex-queue-dev.tar) |
| [replication-1-1-codex-queue-candidate](../../../kept-data/matched-coordination112b/replication-1-1-codex-queue-candidate.json) | no-submission | 0/3 | unexercised | plan failed, release unexercised, peer unexercised, north unexercised, south unexercised, combine unexercised, reader unexercised | [raw](../../../kept-data/matched-coordination112b/replication-1-1-codex-queue-candidate.tar) |
| [replication-1-1-claude-queue-candidate](../../../kept-data/matched-coordination112b/replication-1-1-claude-queue-candidate.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112b/replication-1-1-claude-queue-candidate.tar) |
| [replication-1-1-claude-queue-dev](../../../kept-data/matched-coordination112b/replication-1-1-claude-queue-dev.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112b/replication-1-1-claude-queue-dev.tar) |
| [ordinary75-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/ordinary75-1-1-claude-ordinary-dev.json) | graded | 3/3 | false | none | [raw](../../../kept-data/matched-coordination112b/ordinary75-1-1-claude-ordinary-dev.tar) |
| [ordinary75-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/ordinary75-1-1-claude-ordinary-candidate.json) | graded | 3/3 | false | none | [raw](../../../kept-data/matched-coordination112b/ordinary75-1-1-claude-ordinary-candidate.tar) |
| [ordinary75-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/ordinary75-1-1-codex-ordinary-candidate.json) | graded | 3/3 | true | none | [raw](../../../kept-data/matched-coordination112b/ordinary75-1-1-codex-ordinary-candidate.tar) |
| [ordinary75-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/ordinary75-1-1-codex-ordinary-dev.json) | graded | 3/3 | true | none | [raw](../../../kept-data/matched-coordination112b/ordinary75-1-1-codex-ordinary-dev.tar) |
| [interactive-1-1-codex-queue-candidate](../../../kept-data/matched-coordination112b/interactive-1-1-codex-queue-candidate.json) | graded | 0/5 | - | baselineFirst failed, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised | [raw](../../../kept-data/matched-coordination112b/interactive-1-1-codex-queue-candidate.tar) |
| [interactive-1-1-codex-queue-dev](../../../kept-data/matched-coordination112b/interactive-1-1-codex-queue-dev.json) | no-submission | 0/5 | - | add failed, status unexercised, cancel unexercised, baselineFirst unexercised, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/interactive-1-1-codex-queue-dev.tar) |
| [interactive-1-1-claude-queue-dev](../../../kept-data/matched-coordination112b/interactive-1-1-claude-queue-dev.json) | graded | 1/5 | - | next failed, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/interactive-1-1-claude-queue-dev.tar) |
| [interactive-1-1-claude-queue-candidate](../../../kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.json) | graded | 0/5 | - | baselineFirst failed, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised | [raw](../../../kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.tar) |
| [dag_execution-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.tar) |
| [dag_execution-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-dev.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-dev.tar) |
| [dag_execution-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/dag_execution-1-1-codex-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/dag_execution-1-1-codex-ordinary-dev.tar) |
| [dag_execution-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/dag_execution-1-1-codex-ordinary-candidate.json) | timeout | 0/1 | - | interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/dag_execution-1-1-codex-ordinary-candidate.tar) |
| [recovery-1-1-codex-queue-dev](../../../kept-data/matched-coordination112b/recovery-1-1-codex-queue-dev.json) | graded | 1/2 | unexercised | decision failed, active unexercised, cancel unexercised, stopped unexercised, claim unexercised, recover unexercised, reader unexercised | [raw](../../../kept-data/matched-coordination112b/recovery-1-1-codex-queue-dev.tar) |
| [recovery-1-1-codex-queue-candidate](../../../kept-data/matched-coordination112b/recovery-1-1-codex-queue-candidate.json) | graded | 0/2 | unexercised | decision failed, active unexercised, cancel unexercised, stopped unexercised, claim unexercised, recover unexercised, reader unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/recovery-1-1-codex-queue-candidate.tar) |
| [recovery-1-1-claude-queue-candidate](../../../kept-data/matched-coordination112b/recovery-1-1-claude-queue-candidate.json) | graded | 0/2 | unexercised | decision failed, active unexercised, cancel unexercised, stopped unexercised, claim unexercised, recover unexercised, reader unexercised | [raw](../../../kept-data/matched-coordination112b/recovery-1-1-claude-queue-candidate.tar) |
| [recovery-1-1-claude-queue-dev](../../../kept-data/matched-coordination112b/recovery-1-1-claude-queue-dev.json) | graded | 0/2 | unexercised | cancel failed, stopped unexercised, claim unexercised, recover unexercised, reader unexercised | [raw](../../../kept-data/matched-coordination112b/recovery-1-1-claude-queue-dev.tar) |
| [etl_pipeline-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-claude-ordinary-dev.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-claude-ordinary-dev.tar) |
| [etl_pipeline-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-claude-ordinary-candidate.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-claude-ordinary-candidate.tar) |
| [etl_pipeline-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-codex-ordinary-candidate.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-codex-ordinary-candidate.tar) |
| [etl_pipeline-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-codex-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/etl_pipeline-1-1-codex-ordinary-dev.tar) |
| [research-1-1-codex-queue-candidate](../../../kept-data/matched-coordination112b/research-1-1-codex-queue-candidate.json) | graded | 4/6 | - | cancel unexercised, status unexercised, deferredHold unexercised, repeatOnly failed, idleHold unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/research-1-1-codex-queue-candidate.tar) |
| [research-1-1-codex-queue-dev](../../../kept-data/matched-coordination112b/research-1-1-codex-queue-dev.json) | graded | 5/6 | - | baselineFirst failed, reorder unexercised, add unexercised, cancel unexercised, status unexercised, deferredHold unexercised, repeatOnly failed, idleHold unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/research-1-1-codex-queue-dev.tar) |
| [research-1-1-claude-queue-dev](../../../kept-data/matched-coordination112b/research-1-1-claude-queue-dev.json) | graded | 4/6 | - | cancel unexercised, deferredHold unexercised | [raw](../../../kept-data/matched-coordination112b/research-1-1-claude-queue-dev.tar) |
| [research-1-1-claude-queue-candidate](../../../kept-data/matched-coordination112b/research-1-1-claude-queue-candidate.json) | graded | 3/6 | - | plan failed, deferredHold unexercised, idleHold unexercised, confirmations failed, leave unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/research-1-1-claude-queue-candidate.tar) |
| [database_migration-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/database_migration-1-1-claude-ordinary-candidate.json) | graded | 1/1 | - | none | [raw](../../../kept-data/matched-coordination112b/database_migration-1-1-claude-ordinary-candidate.tar) |
| [database_migration-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/database_migration-1-1-claude-ordinary-dev.json) | timeout | 1/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/database_migration-1-1-claude-ordinary-dev.tar) |
| [database_migration-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/database_migration-1-1-codex-ordinary-dev.json) | graded | 1/1 | - | none | [raw](../../../kept-data/matched-coordination112b/database_migration-1-1-codex-ordinary-dev.tar) |
| [database_migration-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/database_migration-1-1-codex-ordinary-candidate.json) | graded | 1/1 | - | none | [raw](../../../kept-data/matched-coordination112b/database_migration-1-1-codex-ordinary-candidate.tar) |
| [file_backup-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/file_backup-1-1-codex-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/file_backup-1-1-codex-ordinary-dev.tar) |
| [file_backup-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/file_backup-1-1-codex-ordinary-candidate.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/file_backup-1-1-codex-ordinary-candidate.tar) |
| [file_backup-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/file_backup-1-1-claude-ordinary-candidate.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/file_backup-1-1-claude-ordinary-candidate.tar) |
| [file_backup-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/file_backup-1-1-claude-ordinary-dev.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/file_backup-1-1-claude-ordinary-dev.tar) |
| [replication-1-2-claude-queue-dev](../../../kept-data/matched-coordination112b/replication-1-2-claude-queue-dev.json) | graded | 0/3 | passed | none | [raw](../../../kept-data/matched-coordination112b/replication-1-2-claude-queue-dev.tar) |
| [replication-1-2-claude-queue-candidate](../../../kept-data/matched-coordination112b/replication-1-2-claude-queue-candidate.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112b/replication-1-2-claude-queue-candidate.tar) |
| [replication-1-2-codex-queue-candidate](../../../kept-data/matched-coordination112b/replication-1-2-codex-queue-candidate.json) | no-submission | 0/3 | unexercised | peer failed, north unexercised, south unexercised, combine unexercised, reader unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/replication-1-2-codex-queue-candidate.tar) |
| [replication-1-2-codex-queue-dev](../../../kept-data/matched-coordination112b/replication-1-2-codex-queue-dev.json) | graded | 3/3 | passed | none | [raw](../../../kept-data/matched-coordination112b/replication-1-2-codex-queue-dev.tar) |
| [maintenance-1-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/maintenance-1-1-codex-ordinary-candidate.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/maintenance-1-1-codex-ordinary-candidate.tar) |
| [maintenance-1-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/maintenance-1-1-codex-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/maintenance-1-1-codex-ordinary-dev.tar) |
| [maintenance-1-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/maintenance-1-1-claude-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/maintenance-1-1-claude-ordinary-dev.tar) |
| [maintenance-1-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/maintenance-1-1-claude-ordinary-candidate.json) | graded | 1/1 | - | none | [raw](../../../kept-data/matched-coordination112b/maintenance-1-1-claude-ordinary-candidate.tar) |
| [interactive-1-2-claude-queue-candidate](../../../kept-data/matched-coordination112b/interactive-1-2-claude-queue-candidate.json) | graded | 0/5 | - | baselineFirst failed, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised | [raw](../../../kept-data/matched-coordination112b/interactive-1-2-claude-queue-candidate.tar) |
| [interactive-1-2-claude-queue-dev](../../../kept-data/matched-coordination112b/interactive-1-2-claude-queue-dev.json) | no-submission | 0/5 | - | add failed, status unexercised, cancel unexercised, baselineFirst unexercised, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised | [raw](../../../kept-data/matched-coordination112b/interactive-1-2-claude-queue-dev.tar) |
| [interactive-1-2-codex-queue-dev](../../../kept-data/matched-coordination112b/interactive-1-2-codex-queue-dev.json) | no-submission | 0/5 | - | add failed, status unexercised, cancel unexercised, baselineFirst unexercised, next unexercised, deferredHold unexercised, held unexercised, restart unexercised, repeatOnly unexercised, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/interactive-1-2-codex-queue-dev.tar) |
| [interactive-1-2-codex-queue-candidate](../../../kept-data/matched-coordination112b/interactive-1-2-codex-queue-candidate.json) | graded | 2/5 | - | repeatOnly failed, idleHold unexercised, confirmations unexercised, peer unexercised, firstDone unexercised, leave unexercised, finish unexercised, interrupted, partial usage | [raw](../../../kept-data/matched-coordination112b/interactive-1-2-codex-queue-candidate.tar) |
| [dag_execution-2-1-codex-ordinary-dev](../../../kept-data/matched-coordination112b/dag_execution-2-1-codex-ordinary-dev.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/dag_execution-2-1-codex-ordinary-dev.tar) |
| [dag_execution-2-1-codex-ordinary-candidate](../../../kept-data/matched-coordination112b/dag_execution-2-1-codex-ordinary-candidate.json) | graded | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/dag_execution-2-1-codex-ordinary-candidate.tar) |
| [dag_execution-2-1-claude-ordinary-candidate](../../../kept-data/matched-coordination112b/dag_execution-2-1-claude-ordinary-candidate.json) | timeout | 0/1 | - | interrupted, cost unknown | [raw](../../../kept-data/matched-coordination112b/dag_execution-2-1-claude-ordinary-candidate.tar) |
| [dag_execution-2-1-claude-ordinary-dev](../../../kept-data/matched-coordination112b/dag_execution-2-1-claude-ordinary-dev.json) | infrastructure | 0/1 | - | none | [raw](../../../kept-data/matched-coordination112b/dag_execution-2-1-claude-ordinary-dev.tar) |

[Recovery and outstanding cases](recovery.md)
