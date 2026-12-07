---
verdict: measured
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 79
id: rq-claude-coding
title: Claude Code ordinary coding on the release tree and deployed
status: done
rank: 3.5
waits_on: 
adopt_if: 
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Claude Code ordinary coding on the release tree and deployed

## Goal

Show that an ordinary Claude Code coding session on the release tree fb0ce57 starts, checks and closes its task at least as well as on deployed.

## Plan

1. Run C:/tmp/h6/fyld-release-v2-5ee16823/claude-coding.cjs: Haiku 5.5 high, a plain request to add median() across src/stats.js and src/format.js with tests and a commit, no harness command named. 2. Three runs each for candidate and deployed, interleaved, one at a time. 3. Grade: 7 hidden checks under Node's permission sandbox, own tests, a done task record with Checked written, no open record, code committed. 4. Save kept-data/2026-12-07-release-claude-coding.json.
