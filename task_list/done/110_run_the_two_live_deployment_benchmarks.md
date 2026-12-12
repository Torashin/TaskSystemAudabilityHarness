---
id: "110"
title: Run the two live deployment benchmarks
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: final-live-pair
files:
  - kept-data/2026-12-05-fyld-luna-results.json
  - kept-data/2026-12-05-fyld-luna-evidence.zip
  - kept-data/MANIFEST.md
  - kept-data/2026-12-05-four-way-luna.md
created: 2026-12-05
---
# Run the two live deployment benchmarks

## Goal

Decide whether 374a232 saves tokens on accepted work while preserving normal coding and owner control of the queue.

Adopt if: All 33 coding checks and all 12 critical queue controls pass. Code and handover quality hold. Total tokens per accepted job fall in both orders within the campaign ceiling.

## Plan

1. Check both native inventories at their actual launch and verify the frozen profiles and remaining budget. Continue quietly if approval is pending. 2. Run the matched SlopCodeBench DAG checkpoint and the 12-control research queue on deployed then candidate. Reverse the order for the repeat. 3. Save official named grades, all-role meters and independently reproduced handovers. Report each workload separately.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-05-four-way-luna.md (+48 -0, 48 lines)
- kept-data/2026-12-05-fyld-luna-evidence.zip (+0 -0, 0 lines)
- kept-data/2026-12-05-fyld-luna-results.json (+3700 -0, 3700 lines)
- kept-data/MANIFEST.md (+3 -0, 22 lines)

## Checked

- `node private/luna-fyld-109/run.cjs run and python private/luna-fyld-109/pack.py -> ten live trials. Offline grading scored all four public submissions on the same 33 checks. Independent verification matched 597 archive files and three manifest hashes.`
- verdict: measured (adopt if: All 33 coding checks and all 12 critical queue controls pass. Code and handover quality hold. Total tokens per accepted job fall in both orders within the campaign ceiling.); result kept-data/2026-12-05-fyld-luna-results.json sha256 fd34378ea4e6; row in task_list/results.jsonl. Commit kept-data/2026-12-05-fyld-luna-results.json with the work: an item that needs this result starts once it is committed
- cost: 127 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 558 words: same-opening "the"
- repo structure, last commit → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The candidate stayed idle when one baseline repeat was released in both queue runs. Both public submissions failed the basic pipeline, array indexing and working directory checks. Keep deployed Fyld in place.
