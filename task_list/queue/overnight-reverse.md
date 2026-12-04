---
skipped_because: No eligible first-pass audited comparisons were completed for the reverse block.
id: overnight-reverse
title: Repeat the audited comparison in reverse order if time permits
status: skipped
rank: 8
waits_on: overnight-read1
adopt_if: 
changed_by: 01a24183-81e0-73b3-aa81-d73972987ce3
---
# Repeat the audited comparison in reverse order if time permits

## Goal

Check whether the candidate's audited token and quality result holds in the opposite order.

## Plan

1. Require four complete forward audit grades, a complete forward READ1 attempt block, sufficient remaining funds and room for 36 minutes plus grading within the original deadline. If any is missing, record the reason and pass to the handover. 2. In the same isolated study issue gpt-four-way.cjs --run audit <arm> 2 once per arm: candidate, superpowers, deployed, stock. Keep fixtures fresh and settings identical. Allow 9 minutes per arm. 3. Save independent grades, request-level usage and interrupted attempts.
