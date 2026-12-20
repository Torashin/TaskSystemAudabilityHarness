---
id: "136"
title: Skill assessment spreadsheet on Google Drive
status: done
session: f2a64119-bc56-47bc-b7c6-298fa124b2e8
files:
  - harness/assess.cjs
  - assess.cjs
created: 2026-12-19
---
# Skill assessment spreadsheet on Google Drive

## Goal

A Google Sheet listing every harness skill and command with origin, status, problems found and a keep/install/remove recommendation

## Plan

1. Build the rows from SKILL.md and commands/*.md frontmatter plus the task 135 audit. 2. Upload as a Google Sheet and format it. 3. Read back the row count.

## Files

- none changed

## Checked

- `Sheets get_values on the uploaded sheet -> 240 rows (header + 239), names A2:A240 in the same order as the local CSV, rows 215-216 match the CSV cell for cell; batch format update -> status success (16 requests)`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- code checks: skipped (no code file changed)
- prose patterns: 0 in 89 words

## Left over

The recommendations are proposals: none is applied to core/skills.json or the install yet. Assumes Python and Rust are your languages (Rust LSP plugin is enabled); change column H if not.
