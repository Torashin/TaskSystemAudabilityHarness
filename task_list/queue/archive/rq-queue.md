---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 73
id: rq-queue
title: Model-driven research queue on the repaired candidate and deployed
status: done
rank: 1
waits_on: 
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Model-driven research queue on the repaired candidate and deployed

## Goal

Show whether the repaired queue-only candidate controls a live research queue at least as well as deployed.

## Plan

1. Stage tree 1cd52de and the queue-only Codex home in C:/tmp/h6/fyld-release-7b7b9c8b25bb. 2. Run research.cjs: three runs per setup on the patched state-driven controller, GPT-6-luna high, one at a time, order rotated, 20 minute limit each, spend carried forward under the 3 dollar cap. 3. Grade each run offline: 12 controls, results reproduced, results committed and cited. 4. Save kept-data/2026-12-06-release-queue.json and its evidence zip.
