---
id: "84"
title: Attribute benchmark tokens to the capabilities they exercised
status: done
session: 01a22975-bc74-7422-ad41-2316a71cd786
files:
  - follow-up/fyld-queue/capability-costs.cjs
  - follow-up/fyld-queue/capability-costs.test.cjs
  - follow-up/fyld-queue/capability-view.cjs
  - follow-up/fyld-queue/capability-costs.html
  - follow-up/fyld-queue/capability-costs.json
  - follow-up/fyld-queue/capability_costs.py
  - follow-up/fyld-queue/capability_catalog.py
  - follow-up/fyld-queue/test_capability_costs.py
  - follow-up/fyld-queue/capability-view.tmpl
created: 2026-11-30
---
# Attribute benchmark tokens to the capabilities they exercised

## Goal

Show which Fyld capabilities each setup exercised, the observed token cost, and where the data cannot price a feature.

## Plan

1. Reconcile saved receipts and classify requests with shared costs visible. 2. Build a filterable comparison and link it from SESSION.md. 3. Test totals, coverage and the reader view against the original receipts.

## Files

- follow-up/fyld-queue/capability-costs.html (+264 -0, 264 lines)
- follow-up/fyld-queue/capability-costs.json (+1 -0, 1 lines)
- follow-up/fyld-queue/capability-view.tmpl (+264 -0, 264 lines)
- follow-up/fyld-queue/capability_catalog.py (+145 -0, 145 lines)
- follow-up/fyld-queue/capability_costs.py (+292 -0, 292 lines)
- follow-up/fyld-queue/test_capability_costs.py (+154 -0, 154 lines)

## Checked

- `python -B -m unittest discover -s follow-up/fyld-queue -p test_capability_costs.py -> 9 passed; python -B follow-up/fyld-queue/capability_costs.py --check -> 29 native receipts, 680 requests, all four token components reconciled; node --test follow-up/fyld-queue/benchmark.test.cjs -> 8 passed; local headless Edge -> 10 filter and accounting checks passed`
- cost: 25 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/test_capability_costs.py::test_native_meters_covered_and_each_component_conserved, follow-up/fyld-queue/test_capability_costs.py::test_fragments_and_replayed_messages_count_once, follow-up/fyld-queue/test_capability_costs.py::test_ack_changes_the_instruction_window_only_in_the_receiving_process, follow-up/fyld-queue/test_capability_costs.py::test_tool_inference_ignores_cited_checks_and_preserves_shared_work, follow-up/fyld-queue/test_capability_costs.py::test_short_run_times_out_after_four_correct_repairs_are_committed, follow-up/fyld-queue/test_capability_costs.py::test_original_queue_bills_and_published_annotations, follow-up/fyld-queue/test_capability_costs.py::test_owner_grade_and_missing_windows, follow-up/fyld-queue/test_capability_costs.py::test_capabilities_preserve_scored_zero_and_unexercised_cases, and 1 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.65 (was n/a (no functions)); approximate (python could not start)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 0 in 127 words
- repo structure, begin → now: code files 357 → 360; lines 50,290 → 50,881; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 404; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Matched feature-on/off trials and a live owner-steered run on the revised candidate remain unmeasured.
