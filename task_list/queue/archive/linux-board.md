---
verdict: adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 83
id: linux-board
title: Let the research board finish updating in the offline Linux worker
status: done
rank: 10
waits_on: worker-brief
adopt_if: Git filters the same names, the actual sandbox returns successfully, and every existing board visibility check passes.
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Let the research board finish updating in the offline Linux worker

## Goal

Make ordinary task begin and finish return in the network-disabled Codex Linux sandbox and keep ignored task titles private.

## Plan

1. Reproduce the Git ignore lookup with a pipe and a regular file. 2. Reuse the file input path for Git and Python. 3. Check ignored paths and ordinary begin and finish in the pinned sandbox.
