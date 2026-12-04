---
id: "102"
title: Prepare the smallest candidate patches and focused checks
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: candidate-patches
files:
  - kept-data/2026-12-04-candidate.json
  - kept-data/MANIFEST.md
  - private/four-way-benchmark/merge-preview/harness/task-system/queue.js
  - private/four-way-benchmark/merge-preview/harness/task-system/tests/test_queue_integrity.js
  - private/four-way-benchmark/merge-preview/harness/core/CODEX-LEAN.md
  - private/four-way-benchmark/merge-preview/harness/core/codex-queue/SKILL.md
  - private/four-way-benchmark/merge-preview/harness/task-system/result-citation.js
  - private/four-way-benchmark/merge-preview/harness/core/AGENTS.md
created: 2026-12-04
---
# Prepare the smallest candidate patches and focused checks

## Goal

Preserve deployed behavior and apply the READ1 lessons through the existing candidate entry points.

Adopt if: The selected changes pass their focused checks, preserve required behavior and have a named caller or concrete use. Record the exact candidate to compare.

## Plan

1. Use the inventory to select small candidate changes. Preserve the kept-data rule. Check required inputs first, match verification to the decision and use short instructions on demand. Start with one evidenced source of wasted turns.
2. Work in the candidate checkout. Reuse existing commands and modules. For a new public layer name its production caller or independent use. Reuse matching receipts and focus new regressions on changed paths. The first new check starts the shared 120-minute clock; record the UTC start and deadline for later stages.
3. Record the exact candidate revision, changed behavior, focused evidence and deferred FYLD cases for overnight-freeze. A larger unresolved fix can stay open. Report known behavior of the frozen candidate if no patch qualifies.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-04-candidate.json (+22 -0, 22 lines)
- kept-data/MANIFEST.md (+1 -0, 6 lines)

## Checked

- `node --test on the affected queue, citation and installer paths -> nine passed; the new regression failed before the fix`
- verdict: adopted (adopt if: The selected changes pass their focused checks, preserve required behavior and have a named caller or concrete use. Record the exact candidate to compare.); result kept-data/2026-12-04-candidate.json sha256 28f579f8996b; row in task_list/results.jsonl. Commit kept-data/2026-12-04-candidate.json with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 353 words
- repo structure, last commit → now: code files 394; lines 55,115; median length 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 508; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Native behavior and token savings still need the matched four-way trials.
