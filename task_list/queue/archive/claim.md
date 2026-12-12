---
verdict: adopted
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 87
id: claim
title: Supply the exact scoped claim in the assignment
status: done
rank: 2
waits_on: 
adopt_if: The claim arm passes 4/4 with a committed handoff and uses fewer requests before the edit than the matched baseline.
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Supply the exact scoped claim in the assignment

## Goal

Eight of ten extra requests on the short repair came before the edit. Give the worker its exact claim command and file scope. Expect fewer requests before the edit with the same grade.

## Plan

1. Run the short repair with a 180-second limit: candidate with the saved prompt, then candidate with the same prompt plus the exact begin command. 2. node follow-up/fyld-queue/decision.cjs --run claim. 3. Count requests before the edit and compare complete meters.
