---
id: "70"
title: Place the approved octopus cover in the root README
status: done
session: 01a21f16-3126-7950-ab7a-236e6e49088c
files:
  - README.md
  - docs/assets/harness-cover.jpg
created: 2026-11-27
---
# Place the approved octopus cover in the root README

## Goal

Show the approved octopus artwork in the primary checkout's README.

## Plan

1. Copy the approved banner and title to the root guide. 2. Verify the image and existing guide text. 3. Record the change in Git.

## Files

- README.md (+6 -1, 273 lines)
- docs/assets/harness-cover.jpg (+0 -0, 0 lines)

## Checked

- `git diff --check -- README.md -> clean. A Node comparison matched the approved header and image and the original guide text. Headless Chromium loaded the root cover at 960 and 390 pixels, at its full 3:1 aspect ratio above the title.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 100 words
- repo structure, begin → now: code files 330; lines 47,257; median length 92; 90th percentile length 293; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 344; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
