---
verdict: adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 74
id: first-pass
title: Close a coding item from its first passing check
status: done
rank: 3
waits_on: finish-gates
adopt_if: 
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Close a coding item from its first passing check

## Goal

The frozen candidate repeated three green suites on unchanged files. Let a claimed coding item capture one real check against its declared inputs. Refuse stale evidence after a source or test edit. Expect one passing invocation, a hash and a reproducible command for its reader.

## Plan

1. Run real queue CLI checks for red, green and edited inputs. 2. Confirm that a failed or stale check leaves the task open. 3. Verify the committed result releases its dependent.
