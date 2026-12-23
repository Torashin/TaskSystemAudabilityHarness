---
id: "175"
title: Move helper detail to the model routing skill
status: done
session: e855cebd-485c-4afd-aded-690f855e519e
files:
  - harness/core/AGENTS.md
  - harness/generated/**
  - README.md
created: 2026-12-23
---
# Move helper detail to the model routing skill

## Goal

Global text says when to consider a helper; the skill says which one and how

## Plan

1. Shorten Helpers 2. Render 3. Run instruction, chat-length and validate checks

## Files

- README.md (+1 -0, 611 lines)
- harness/core/AGENTS.md (+4 -25, 77 lines)

## Checked

- `node --test test_instruction_load.js test_chat_length.js -> 10 passed; node tools/validate.cjs -> 21 passed; both installed instruction files read back with the new text. Not covered: whether live sessions load the skill`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- code checks: skipped (no code file changed)
- prose patterns: 0 in 264 words

## Left over

commit when James says so; release the matching model-routing package
