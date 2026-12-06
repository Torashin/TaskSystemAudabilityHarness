# Retained qualification inputs

| File | SHA-256 | Producing commands | Reader |
| --- | --- | --- | --- |
| [2026-12-06-candidate-retest.zip](2026-12-06-candidate-retest.zip) | `51ddd413e231a1f207d7c0464fdbee0140900efa0bc527d81013b9dced1a5477` | `node ordinary.cjs run`, `node grade-retest.cjs <campaign>`, `node claude-exact.cjs <harness-tree>`, `node board-control.cjs <patched-e2e> <task-cli>`, and `python pack.py <campaign> <repair-worktree> <driver-dir>` | The 6 December review in [FINDINGS.md](../FINDINGS.md) and independent rechecks of the nine coding submissions and queue results. |

The archive has per-run coding grades, source and native meters, queue result blobs, Claude receipts, baseline and repair test logs, and the qualification drivers. `summary.json` gives the nine coding rows in trial order. `sha256.json` lists a checksum for each other member. The drivers use the frozen December benchmark installation on the original Windows machine.
