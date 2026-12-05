# Kept study inputs

| File | SHA-256 | How it was made | Used by |
| --- | --- | --- | --- |
| [2026-12-04-inventory.md](2026-12-04-inventory.md) | `27b02c301ad4418512fc9443f7c73f8e1e317322b88307a6ca00a84d451c3c98` | Reviewed the two FYLD reports with `Get-Content`, compared candidate and deployed trees with `git rev-parse`, and checked instruction and receipt hashes with `Get-FileHash`. Saved with `apply_patch`. | candidate-patches, overnight-freeze and overnight-report |
| [2026-12-04-candidate.json](2026-12-04-candidate.json) | `28f579f8996bfb8db733129c282ac32548cb22e43f5dee16636d1a4674c5c725` | Saved the observed Node test results and `git rev-parse HEAD HEAD:harness` with `apply_patch`. | overnight-freeze and overnight-report |
| [2026-12-04-first-preflight.json](2026-12-04-first-preflight.json) | `3289108174e32fddbd38e6ea90503d4b7bd42b3e223c62f5903015445e71ae7b` | Copied the first zero-turn hooks/list and skills/list receipt with Copy-Item. | December stage.cjs and morning review |
| [2026-12-04-read1.json](2026-12-04-read1.json) | `5c02a2f112d4419a1d8e87db77a4b9e4346bd1db6a4ef2c3d829e518becc264a` | Generated three H.264 frames with cv2.VideoWriter, saved the fixture with Node and exercised recording-app.cjs. | READ1 worker setup and independent grader |
| [2026-12-04-freeze.json](2026-12-04-freeze.json) | `995f00f42b3c9584ac0a0d0525a7f1868fb0ffeb56d686b509fe5bd6d22d0a4f` | Read the pins, native checks and fixture into JSON with Node; hashed each named file. | overnight-report and the audit launcher operator |
| [2026-12-04-overnight.md](2026-12-04-overnight.md) | `ff4d3ef98132e5829a0d63153246775e69c0e470d450707c1ce72e3e35f87f23` | Compared the inventory, focused check receipt and native preflight with Node; wrote the decision using apply_patch. | Owner and final-benchmark |
| [2026-12-04-runtime.json](2026-12-04-runtime.json) | `4e0dad6445ea95bb0935f236f08c2b312288600312e6657d8599c14b50d7d3bd` | Hashed the installed Codex executables with Node and read the first paid attempt from the December audit ledger. | December preparation, checks and comparison |
| [2026-12-04-resume.json](2026-12-04-resume.json) | `c7dad9a05043beb9a29bc20b9c06ca866da8d0f1de4996e2d60b7b25a083e81b` | Read the saved audit grade and four native check receipts with Node and recorded the verified test outcomes. | December comparison handover |
