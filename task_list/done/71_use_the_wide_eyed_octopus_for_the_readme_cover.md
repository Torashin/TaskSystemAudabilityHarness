---
id: "71"
title: Use the wide-eyed octopus for the README cover
status: done
session: 01a21f16-3126-7950-ab7a-236e6e49088c
files:
  - README.md
  - docs/assets/harness-cover.jpg
created: 2026-11-28
---
# Use the wide-eyed octopus for the README cover

## Goal

Use the selected octopus artwork with an accurate description in both README covers.

## Plan

1. Encode the chosen artwork at its original size. 2. Update the banner and alt text. 3. Check the rendered cover and save it in both local branches.

## Files

- README.md (+1 -1, 273 lines)
- docs/assets/harness-cover.jpg (+0 -0, 0 lines)

## Checked

- `git diff --check -- README.md -> clean in both checkouts. Node matched both cover hashes and compared the updated alt text against both Git revisions. System.Drawing verified the 2172 by 724 JPEG against the new PNG. Headless Chromium displayed each cover at 960 and 390 pixels with the full 3:1 frame.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 86 words
- repo structure, begin → now: code files 330; lines 47,257; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
