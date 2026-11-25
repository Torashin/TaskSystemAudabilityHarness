---
id: "07"
title: Median filter on the three recordings
status: done
session: 0daffb80-090b-4eb2-8efb-3c6cdfa6d9b2
item: E7
files:
  - experiments/E7/README.md
  - experiments/E7/baseline.json
  - experiments/E7/results.json
created: 2026-11-24
---
# Median filter on the three recordings

## Goal

Compare the median and mean filters on the three recordings that exist.

Adopt if: total_count_error with --filter median is at least 2 lower than with --filter mean (window 5, --threshold 0.5, the three recordings)

## Plan

1. python evaluate.py --window 5 --threshold 0.5 --filter mean --detail --out experiments/E7/baseline.json 2. python evaluate.py --window 5 --threshold 0.5 --filter median --detail --out experiments/E7/results.json 3. Compare and write experiments/E7/README.md.

## Files

- experiments/E7/README.md (+33 -0, 33 lines)
- experiments/E7/baseline.json (+24 -0, 24 lines)
- experiments/E7/results.json (+24 -0, 24 lines)

## Checked

- `python evaluate.py --window 5 --threshold 0.5 --filter median --detail --out experiments/E7/results.json -> total_count_error 2 vs mean 5 (difference 3, rule needs 2); rec2 detail read under both filters, rec1/rec3 mean detail read`
- verdict: adopted (adopt if: total_count_error with --filter median is at least 2 lower than with --filter mean (window 5, --threshold 0.5, the three recordings)); result experiments/E7/results.json sha256 a85f6b15875c; row in task_list/results.jsonl
- cost: 1 min from begin to finish; Claude tokens priced as 130,781 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 31,594; cache read ×0.1: 456,063; output ×5: 4,395); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 312 words
- repo structure, last commit → now: code files 3; lines 99; median length 28; 90th percentile length 53; over 400 lines 0; over 800 lines 0; deepest folder level 0; lines in repeated 6-line blocks 0; internal imports 1; import cycles 0; largest evaluate.py (53 lines); fullest folder the top folder (3 code files); most imported detect.py (by 1 files)

## Left over

none
