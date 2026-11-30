---
verdict: adopted
session: 01a22975-bc74-7422-ad41-2316a71cd786
task: 80
id: meter-coverage
title: Show missing token meters on the session page and in reports
status: done
rank: 8
waits_on: native-check
adopt_if: 
changed_by: 01a22975-bc74-7422-ad41-2316a71cd786
---
# Show missing token meters on the session page and in reports

## Goal

The live page currently calls five unmetered authoring items zero priced tokens. Distinguish an observed zero, missing meters and partial coverage.

## Plan

1. Use recorded numerical prices and their coverage on the session page and in the queue report. 2. Test old, mixed, zero and complete records without a model call.
