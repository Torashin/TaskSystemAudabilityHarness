---
id: "68"
title: Style the harness README
status: done
session: 01a21f16-3126-7950-ab7a-236e6e49088c
files:
  - README.md
  - docs/assets/harness-cover.jpg
  - docs/assets/session-preview.png
created: 2026-11-27
---
# Style the harness README

## Goal

Give the README a distinctive visual presentation and a contents table while preserving the existing guide.

## Plan

1. Review the supplied README examples and capture the current content. 2. Add a cover, session preview and navigation. 3. Compare the content and check the rendered layout and links.

## Files

- README.md (+51 -17, 551 lines)
- docs/assets/harness-cover.jpg (+0 -0, 0 lines)
- docs/assets/session-preview.png (+0 -0, 0 lines)

## Checked

- `git diff --check -- README.md -> clean. Node compared the README with its task baseline -> prose, 25 original tables, 7 example blocks and both flowcharts matched after removing presentation markup. Node checked 161 trial values against the archives, resolved 67 Markdown links and replayed all 11 example commands. Headless Chromium rendered both local images and diagrams at 960 px and 390 px with no broken heading links or page overflow.`
- cost: 12 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 492 words
- repo structure, begin → now: code files 341; lines 48,422; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,703; internal imports 359; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
