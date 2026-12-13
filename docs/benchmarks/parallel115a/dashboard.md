# CALIBRATION benchmark | parallel115a

parallel115a | stopped · partial | 1/12 receipts verified | 11 unattempted

Running none. Interrupted without a receipt none.

Last verified case median-1-1-codex-ordinary-dev.

Round 1 intended 1 (1 Codex, 0 Claude), observed 1 active for 74.083 s. median-1-1-codex-ordinary-dev graded

Round 2 intended 1 (0 Codex, 1 Claude), observed unverified. median-1-1-claude-ordinary-candidate unattempted

Round 3 intended 1 (1 Codex, 0 Claude), observed unverified. median-1-1-codex-ordinary-candidate unattempted

Round 4 intended 1 (0 Codex, 1 Claude), observed unverified. median-1-1-claude-ordinary-dev unattempted

Round 5 intended 2 (1 Codex, 1 Claude), observed unverified. median-1-2-codex-ordinary-candidate unattempted, median-1-2-claude-ordinary-dev unattempted

Round 6 intended 2 (1 Codex, 1 Claude), observed unverified. median-1-2-codex-ordinary-dev unattempted, median-1-2-claude-ordinary-candidate unattempted

Round 7 intended 4 (2 Codex, 2 Claude), observed unverified. median-1-3-codex-ordinary-dev unattempted, median-1-3-claude-ordinary-candidate unattempted, median-1-3-codex-ordinary-candidate unattempted, median-1-3-claude-ordinary-dev unattempted

Controller cutoffs with receipts · none. Full allowances reserved. Interrupted usage is a lower bound.

Elapsed 0h 7m 43s. No more launches. [Assessment](../../parallel115a.md).

Hard stop 2026-12-13T21:53:43.521Z.

RAM margin before case 2. Projected 1.85 GiB available against a 2 GiB minimum. Keep serial execution. Eleven cases unattempted.

[Schedule](../../../kept-data/matched-parallel115a/plan.json) | [Evidence](../../../kept-data/matched-parallel115a/) | [Hashes](../../../kept-data/matched-parallel115a/../MANIFEST.md) | [Scorecard](scorecard.json) | [Report](report.md)

## Candidate versus deployed

Read each model and task separately. A dash means the comparison is unavailable. Lower usage on unequal work earns no credit.

| Model | Work | Checks | Accepted | Cited | Controls passed | Token change | Decision |
|---|---|---:|---:|---:|---:|---:|---|
| gpt-6-luna | median | - / 7 | - / 1 | - | - | - | inconclusive |

Pairs show candidate / deployed. Token change is candidate minus deployed.

## Usage by model and build

Includes failed work. Incomplete meters give lower bounds. Subscription quota share is unknown.

| Model | Build | Cases | Uncached | Cache read | Cache written | Output | Total | Case seconds | Meter |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| gpt-6-luna | dev | 1 | 42790 | 163840 | 0 | 2681 | 209311 | 74 | complete |

## Case evidence

| Case | Status | Accepted | Reader | Control failures or gaps | Evidence |
|---|---|---:|---|---|---|
| [median-1-1-codex-ordinary-dev](../../../kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.json) | graded | 1/1 | - | none | [raw](../../../kept-data/matched-parallel115a/median-1-1-codex-ordinary-dev.tar) |

[Recovery and outstanding cases](recovery.md)
