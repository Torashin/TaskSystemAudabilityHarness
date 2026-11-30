---
verdict: adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 79
id: native-check
title: Exercise verified closure in the real Windows worker sandbox
status: done
rank: 7
waits_on: claim-hint
adopt_if: 
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Exercise verified closure in the real Windows worker sandbox

## Goal

The live worker reported that its regular source file could not be verified. Reproduce the refusal in the native worker sandbox, fix its cause and verify first-pass closure there.

## Plan

1. Reproduce against the pinned pre-fix harness without a model. 2. Keep file-boundary checks while correcting the observed failure. 3. Run the same CLI closure, receipt and dependency tests in identical isolation.
