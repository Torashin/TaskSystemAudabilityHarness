---
verdict: adopted
session: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
task: 89
id: safe-commit
title: Check whether a Windows-safe commit removes the commit retries
status: done
rank: 4
waits_on: 
adopt_if: Zero failed commit commands with the same grade and no more requests than the first-pass arm.
changed_by: d3fc9073-846c-4f1b-8d2d-5fd7f5d0555d
---
# Check whether a Windows-safe commit removes the commit retries

## Goal

Frozen and revised workers each recovered from a failed Git commit. Give one PowerShell-safe commit line. Expect zero failed commit commands.

## Plan

1. Read the saved traces for the failed commit commands. 2. Add only the commit line to the first-pass arm. 3. node follow-up/fyld-queue/decision.cjs --run safe-commit. 4. Count failed commit commands and requests.
