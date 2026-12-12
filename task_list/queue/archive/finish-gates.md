---
verdict: adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 73
id: finish-gates
title: Remove two avoidable finish failures
status: done
rank: 2
waits_on: owner-controls
adopt_if: 
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Remove two avoidable finish failures

## Goal

All four reviewed harness runs hit test duplication. A separate Linux pilot stalled on Python input. Report copies added only in tests, keep production copies blocking, and give the Python scorer a regular input file. Expect useful evidence with fewer retries and no stalled record.

## Plan

1. Test production, test-only and mixed duplicates. 2. Exercise Python AST scoring through a regular input file. 3. Render and validate the instructions.
