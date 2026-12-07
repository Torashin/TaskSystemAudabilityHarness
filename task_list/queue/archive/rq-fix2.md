---
verdict: adopted
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 75
id: rq-fix2
title: Put the wait-for-go rule in the always-loaded Codex instructions
status: done
rank: 1.55
waits_on: 
adopt_if: The new assertion fails before the edit and passes after it, and the full suite passes.
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Put the wait-for-go rule in the always-loaded Codex instructions

## Goal

A queue-only Codex worker told to wait for the go-ahead starts no experiment before it, from its first action.

## Plan

1. Add an assertion to test_install_codex_lean.js that the installed AGENTS.md carries the rule; see it fail. 2. Add one sentence to harness/core/CODEX-LEAN.md, mirroring deployed's always-loaded line. 3. Run the full suite and a scratch install with validate.cjs. 4. Commit.
