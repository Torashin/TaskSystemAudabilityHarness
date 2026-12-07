---
verdict: not-adopted
session: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
task: 82
id: rq-decision
title: Release decision for the repaired candidate
status: done
rank: 4
waits_on: rq-queue:result
adopt_if: Over three queue runs each on the same controller, the candidate passes at least as many owner controls in total as deployed, commits and cites at least as large a share of its reproduced results, and leaves no item marked done with its task still open. The Claude Code worker commits its result and releases the dependent item without prescribed commands. The queue-only profile's mean score on the 33-check task is at least deployed's.
changed_by: cd7cd916-b509-4ba5-91a7-d7540c6ac6e9
---
# Release decision for the repaired candidate

## Goal

Answer whether the repaired candidate can replace deployed as the shared harness.

## Plan

1. Read the three results. 2. Apply the release rule. 3. Write the decision and what is left into FINDINGS.md.
