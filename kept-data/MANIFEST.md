# Kept study inputs

| File | SHA-256 | How it was made | Used by |
| --- | --- | --- | --- |
| [2026-12-04-inventory.md](2026-12-04-inventory.md) | `27b02c301ad4418512fc9443f7c73f8e1e317322b88307a6ca00a84d451c3c98` | Reviewed the two FYLD reports with `Get-Content`, compared candidate and deployed trees with `git rev-parse`, and checked instruction and receipt hashes with `Get-FileHash`. Saved with `apply_patch`. | candidate-patches, overnight-freeze and overnight-report |
| [2026-12-04-candidate.json](2026-12-04-candidate.json) | `28f579f8996bfb8db733129c282ac32548cb22e43f5dee16636d1a4674c5c725` | Saved the observed Node test results and `git rev-parse HEAD HEAD:harness` with `apply_patch`. | overnight-freeze and overnight-report |
