---
id: "96"
title: Test five token savings on the Fyld hybrid against GPT baselines
usage_receipt: 9d124aac6d49f859cee536d4d0be83915a73ceb8b542a3bb4fd1ac63657d1f04
status: done
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
files:
  - follow-up/fyld-queue/gpt-variant.cjs
  - follow-up/fyld-queue/gpt-variant.test.cjs
  - follow-up/fyld-queue/gpt-decision.cjs
  - follow-up/fyld-queue/gpt-profile.cjs
  - follow-up/fyld-queue/gpt-decision.test.cjs
  - follow-up/fyld-queue/decision/gpt/variants.json
  - follow-up/fyld-queue/variant-receipts.cjs
  - follow-up/fyld-queue/variant-receipts.test.cjs
  - follow-up/fyld-queue/gpt-session.cjs
  - follow-up/fyld-queue/decision/gpt/variant-steps.json
  - follow-up/fyld-queue/decision-report.cjs
  - follow-up/fyld-queue/decision/decision.json
created: 2026-11-30
---
# Test five token savings on the Fyld hybrid against GPT baselines

## Goal

Measure release-before-claim, a job brief, verify-once, finish-side commit and owner-only research lines on the pinned candidate, locally first and live where the result could change the coding or research recommendation, inside the 1.80 dollar stop.

## Plan

1. Build each change as its own commit on research/fyld-variants (private/fyld-variants) with a local behavior test. 2. Price each change from saved receipts. 3. Add variant and audit-requirement arms to the GPT runner. 4. Run live trials one at a time when RAM allows, grading offline between them. 5. Report per change and per run, then hand the numbers to task 92.

## Files

- follow-up/fyld-queue/decision-report.cjs (+2 -2, 172 lines)
- follow-up/fyld-queue/decision/decision.json (+204 -0, 204 lines)
- follow-up/fyld-queue/decision/gpt/variant-steps.json (+764 -0, 764 lines)
- follow-up/fyld-queue/decision/gpt/variants.json (+89 -0, 89 lines)
- follow-up/fyld-queue/gpt-decision.cjs (+14 -4, 208 lines)
- follow-up/fyld-queue/gpt-profile.cjs (+7 -5, 118 lines)
- follow-up/fyld-queue/gpt-session.cjs (+2 -1, 157 lines)
- follow-up/fyld-queue/gpt-variant.cjs (+86 -0, 86 lines)
- follow-up/fyld-queue/gpt-variant.test.cjs (+72 -0, 72 lines)
- follow-up/fyld-queue/variant-receipts.cjs (+130 -0, 130 lines)
- follow-up/fyld-queue/variant-receipts.test.cjs (+29 -0, 29 lines)

## Checked

- `node --test gpt-variant.test.cjs gpt-decision.test.cjs variant-receipts.test.cjs decision.test.cjs decision-report.test.cjs decision-grade.test.cjs -> 32 pass; 6 live GPT runs graded offline`
- cost: 85 min from begin to finish; Claude tokens priced as 5,607,692 input tokens (input ×1: 288; cache write ×1.25: 0, ×2: 242,828; cache read ×0.1: 43,497,379; output ×5: 154,402); 1 session
- tests the diff adds: follow-up/fyld-queue/gpt-variant.test.cjs::the pinned variant commit holds the pinned harness tree, and each change is a separate commit, follow-up/fyld-queue/gpt-variant.test.cjs::the new arms run and get only the files their setup uses, follow-up/fyld-queue/gpt-variant.test.cjs::both audit arms carry the same requirement, and the owner chat is never told to run work, follow-up/fyld-queue/gpt-variant.test.cjs::an early claim on the paused queue fails and the go-ahead command releases and claims in one PowerShell line, follow-up/fyld-queue/variant-receipts.test.cjs::requests carry their own tokens and commands, and the claim retry spans refused claim to first success
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 193 words
- repo structure, begin → now: code files 381 → 385; lines 53,456 → 53,786; median length 94; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745 → 3,751; internal imports 456 → 465; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Lean hybrid and Superpowers research repeat 2 in reverse order (about 0.098 dollars, above the 0.0401 left). A worker re-rank over a newer owner steer and finishing a skipped run are still allowed.
