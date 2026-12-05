---
id: "108"
title: Measure four current harness profiles on GPT Luna
status: done
session: 01a24183-81e0-73b3-aa81-d73972987ce3
files:
  - kept-data/2026-12-05-luna-comparison.json
  - kept-data/2026-12-05-luna-evidence.zip
  - kept-data/MANIFEST.md
created: 2026-12-05
---
# Measure four current harness profiles on GPT Luna

## Goal

Measure raw tokens, elapsed time, correctness and quality for stock, Superpowers, frozen deployed and candidate as each runs on GPT-6-luna high today.

## Plan

1. Freeze the profile state, inputs, costs and limits in a separate comparison. 2. Run the public coding and steered queue workloads with native trust enforced and independent grading. 3. Report every outcome, measure and missing result.

## Files

- harness/core/AGENTS.md (+7 -0, 69 lines)
- kept-data/2026-12-05-luna-comparison.json (+1197 -0, 1197 lines)
- kept-data/2026-12-05-luna-evidence.zip (+0 -0, 0 lines)
- kept-data/MANIFEST.md (+2 -0, 18 lines)

## Checked

- `node run.cjs and ordinary.cjs, the pinned SlopCodeBench grader, node offline-grade.cjs and python pack.py -> six complete Luna meters, 66 named public outcomes, 150 hidden checks, 26 defect grades and 24 queue controls. Independent SHA-256 verification matched all 174 archived files and the three installed harness fingerprints.`
- cost: 71 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 207 words
- repo structure, last commit → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The deployed and candidate benchmark copies each reported four modified hooks. Their live Luna measurements and the deployment decision remain on final-live-pair.
