---
id: "69"
title: Use the octopus clerk for the README cover
status: done
session: 01a21f16-3126-7950-ab7a-236e6e49088c
files:
  - README.md
  - docs/assets/harness-cover.jpg
created: 2026-11-27
---
# Use the octopus clerk for the README cover

## Goal

Use the supplied octopus illustration as the README banner at its original framing.

## Plan

1. Check the artwork and banner dimensions. 2. Update the cover and its description. 3. Verify the displayed image and README.

## Files

- README.md (+1 -1, 551 lines)
- docs/assets/harness-cover.jpg (+0 -0, 0 lines)

## Checked

- `git diff --check -- README.md -> clean. Node compared the README with its task baseline -> only the image description changed. System.Drawing compared the JPEG with the supplied PNG -> same 2172 by 724 frame, 39.0 dB across 9408 pixel samples. Headless Chromium -> full banner displayed at 960 px and 390 px, with both diagrams and all heading links intact.`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 79 words
- repo structure, begin → now: code files 341; lines 48,422; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,703; internal imports 359; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
