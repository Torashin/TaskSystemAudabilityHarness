---
verdict: adopted
session: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
task: 53
id: record
title: Name the regression test and commit in each record
status: done
rank: 2
waits_on: 
adopt_if: Every cited test resolves in the repository, the selected local tests pass, and the always-loaded instructions grow by at most 200 bytes.
changed_by: e3176908-dc1a-4cfd-a0fc-987fc3f95ea0
---
# Name the regression test and commit in each record

## Goal

A reader can find and rerun the test a record cites, and the commit that holds the work, with no extra model tokens.

## Plan

1. finish lists the test functions the diff adds or changes as path::name, read from the diff. 2. The end message's Record line names the commit when one was made. 3. Test both in task-system/tests. 4. Save follow-up/study-007/results/record.json with the tests run and the bytes the instructions grew by.
