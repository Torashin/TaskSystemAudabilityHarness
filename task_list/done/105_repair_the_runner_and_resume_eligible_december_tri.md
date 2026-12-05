---
id: "105"
title: Repair the runner and resume eligible December trials
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
item: december-resume
files:
  - follow-up/overnight-2026-12-04/stage.cjs
  - follow-up/overnight-2026-12-04/run.cjs
  - follow-up/overnight-2026-12-04/run.test.cjs
  - follow-up/overnight-2026-12-04/README.md
  - kept-data/2026-12-04-resume.json
  - kept-data/MANIFEST.md
  - kept-data/2026-12-04-runtime.json
  - README.md
  - task_list/queue/RULES.md
created: 2026-12-04
---
# Repair the runner and resume eligible December trials

## Goal

Run eligible trials independently and keep native review, status and resumption simple.

## Plan

1. Repair the test entry point. 2. Recheck each required profile and run the ready trials once inside the common budget. 3. Record the meters, grades and any actual blocker.

## Files

- README.md (+2 -0, 555 lines)
- follow-up/overnight-2026-12-04/README.md (+21 -0, 21 lines)
- follow-up/overnight-2026-12-04/run.cjs (+213 -0, 213 lines)
- follow-up/overnight-2026-12-04/run.test.cjs (+58 -0, 58 lines)
- follow-up/overnight-2026-12-04/stage.cjs (+27 -37, 82 lines)
- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-04-resume.json (+67 -0, 67 lines)
- kept-data/2026-12-04-runtime.json (+31 -0, 31 lines)
- kept-data/MANIFEST.md (+2 -0, 12 lines)

## Checked

- `node run.cjs test -> 23 passed; smoke -> native Git round trip passed; check -> stock and Superpowers passed, both Fyld approvals logged; noninteractive review and expired resume exited before opening any window`
- verdict: measured; result kept-data/2026-12-04-resume.json sha256 c7dad9a05043; row in task_list/results.jsonl. Commit kept-data/2026-12-04-resume.json with the work: an item that needs this result starts once it is committed
- cost: 670 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/overnight-2026-12-04/run.test.cjs::ready profiles can run, and resuming advances past completed rows, follow-up/overnight-2026-12-04/run.test.cjs::a changed native hook or missing stock reader blocks that work, follow-up/overnight-2026-12-04/run.test.cjs::an unattended review exits before opening Codex or taking the profile lock, follow-up/overnight-2026-12-04/run.test.cjs::a new comparison has one 110-minute window across resumes, follow-up/overnight-2026-12-04/run.test.cjs::the reverse order requires every first pass and enough time and money for the block
- new duplicate blocks: 0
- complexity share (functions over 10): 0.61 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 358 words
- repo structure, last commit → now: code files 397 → 399; lines 55,271 → 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 509 → 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

No matched comparison on the repaired runtime. Two Fyld approvals remain in the handover.
