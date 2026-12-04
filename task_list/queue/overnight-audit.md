---
skipped_because: December preflight ended with both Fyld hook sets awaiting native review. No audited coding trial launched.
id: overnight-audit
title: Compare audited coding across all four harnesses
status: skipped
rank: 6
waits_on: overnight-freeze
adopt_if: 
changed_by: 01a24183-81e0-73b3-aa81-d73972987ce3
---
# Compare audited coding across all four harnesses

## Goal

Collect four independently graded three-job handoffs under the same conditions.

## Plan

1. Read the dated launch sheet. Launch only with verified profiles, funds, RAM and time. In the isolated study use gpt-four-way.cjs --run audit <arm> 1 once per arm in order: stock, deployed, superpowers, candidate. Use one fresh checkout per arm and the stock reader. 2. Allow 9 minutes per arm including grading. Save hidden checks, valid-code control, planted faults, proof for each job and all role meters. Reconcile every interrupted attempt. 3. Preserve time for all four READ1 cases and grading. End this stage with the run IDs and completed or missing cells.
