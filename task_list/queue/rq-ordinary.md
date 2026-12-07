---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 80
id: rq-ordinary
title: Codex ordinary coding on the release tree
status: done
rank: 3.6
waits_on: 
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Codex ordinary coding on the release tree

## Goal

Show that the one-sentence change from 1cd52de to fb0ce57 in the always-loaded Codex file keeps the queue-only profile's ordinary-coding result.

## Plan

1. Run C:/tmp/h6/fyld-ordinary-v2-d345334b/ordinary.cjs: the 6 December fixture on tree fb0ce57, queue-only profile, three runs, GPT-6-luna high, spend carried forward under the 3 dollar cap. 2. Grade with grade-retest.cjs: 75 hidden checks, 13 seeded defects. 3. Compare with the three deployed runs of 6 December. 4. Save kept-data/2026-12-07-release-ordinary.json.
