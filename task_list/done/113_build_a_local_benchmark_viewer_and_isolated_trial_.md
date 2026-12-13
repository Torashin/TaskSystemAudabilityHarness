---
id: "113"
title: Build a local benchmark viewer and isolated trial playground
status: done
session: 01a26f6f-dc78-70a2-b0bd-69c1cf559523
files:
  - tools/benchmark-viewer/**
  - tools/benchmark-playground/**
created: 2026-12-13
---
# Build a local benchmark viewer and isolated trial playground

## Goal

Explain recorded outcomes, follow checkpoints and rehearse version comparisons without touching campaign files.

## Plan

1. Validate snapshots and CLI against retained grades. 2. Build and test the monitor, inspector, history and analysis. 3. Rehearse isolated trials and verify browser operation.

## Files

- docs/benchmarks/coordination112b/dashboard.md (+15 -6, 70 lines)
- docs/benchmarks/coordination112b/recovery.md (+9 -5, 37 lines)
- docs/benchmarks/coordination112b/report.md (+18 -8, 287 lines)
- docs/benchmarks/coordination112b/scorecard.json (+18323 -15459, 18365 lines)
- kept-data/matched-coordination112b/.running (+0 -1, 0 lines)
- kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.outcome.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/dag_execution-1-1-claude-ordinary-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.outcome.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.start.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-candidate.tar (+0 -0, 0 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-dev.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-dev.outcome.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/interactive-1-1-claude-queue-dev.tar (+0 -0, 0 lines)
- kept-data/matched-coordination112b/preflight-1797166092490.json (+1 -0, 1 lines)
- kept-data/matched-coordination112b/revision-2.json (+1 -0, 1 lines)
- tools/benchmark-playground/builds.cjs (+29 -0, 29 lines)
- tools/benchmark-playground/run.cjs (+156 -0, 156 lines)
- tools/benchmark-viewer/README.md (+74 -0, 74 lines)
- tools/benchmark-viewer/catalog.cjs (+72 -0, 72 lines)
- tools/benchmark-viewer/explain.cjs (+137 -0, 137 lines)
- tools/benchmark-viewer/extract.cjs (+97 -0, 97 lines)
- tools/benchmark-viewer/public/app.js (+186 -0, 186 lines)
- tools/benchmark-viewer/public/index.html (+29 -0, 29 lines)
- tools/benchmark-viewer/public/inspect.js (+176 -0, 176 lines)
- tools/benchmark-viewer/public/lab.js (+132 -0, 132 lines)
- tools/benchmark-viewer/public/plan.js (+31 -0, 31 lines)
- tools/benchmark-viewer/public/style.css (+103 -0, 103 lines)
- tools/benchmark-viewer/public/views.js (+148 -0, 148 lines)
- tools/benchmark-viewer/query.cjs (+88 -0, 88 lines)
- tools/benchmark-viewer/screens/compare.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/decision.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/history.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/live.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/mobile.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/monitor.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/playground.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/timeline.png (+0 -0, 0 lines)
- tools/benchmark-viewer/serve.cjs (+110 -0, 110 lines)
- tools/benchmark-viewer/snapshot.cjs (+106 -0, 106 lines)
- tools/benchmark-viewer/tests/browser.cjs (+90 -0, 90 lines)
- tools/benchmark-viewer/tests/compat.cjs (+34 -0, 34 lines)
- tools/benchmark-viewer/tests/extract.test.cjs (+31 -0, 31 lines)
- tools/benchmark-viewer/tests/fixture.cjs (+66 -0, 66 lines)
- tools/benchmark-viewer/tests/reader.test.cjs (+74 -0, 74 lines)
- tools/benchmark-viewer/tests/rehearse.cjs (+18 -0, 18 lines)
- tools/benchmark-viewer/tests/server.test.cjs (+86 -0, 86 lines)
- tools/benchmark-viewer/tests/trials.test.cjs (+38 -0, 38 lines)

## Checked

- `node --test tools/benchmark-viewer/tests/*.test.cjs -> 13 passed. node tools/benchmark-viewer/tests/compat.cjs -> both recorded examples passed. node tools/benchmark-viewer/tests/browser.cjs -> desktop and phone passed. node tools/benchmark-viewer/tests/rehearse.cjs -> six isolated simulations passed.`
- cost: 26 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/benchmark-viewer/tests/extract.test.cjs::extract committed lines and distinguish final board from result commit, tools/benchmark-viewer/tests/reader.test.cjs::holds, unknowns, interrupted usage and original grade, tools/benchmark-viewer/tests/reader.test.cjs::history retains distinct observations and explains missing samples, tools/benchmark-viewer/tests/reader.test.cjs::retain last good generation, follow primary and suppress diagnostics under lock, tools/benchmark-viewer/tests/reader.test.cjs::await first checkpoint, ignore temporary drafts and reject duplicate ids, tools/benchmark-viewer/tests/reader.test.cjs::shared roles count once and first snapshot has no growth baseline, tools/benchmark-viewer/tests/server.test.cjs::server requires credential, origin, generation and fixed paths, tools/benchmark-viewer/tests/server.test.cjs::CLI and API agree on history, reasons, exclusions, IDs and denominators, and 5 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.71 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 1906 words: same-opening "the", same-opening "it", same-opening "the"
- repo structure, begin → now: code files 494 → 515; lines 66,038 → 68,040; median length 92; 90th percentile length 269 → 268; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 800 → 843; import cycles 5; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 42 files)

## Left over

Live model calls remain disabled pending a qualified isolation boundary, verified metering and an authorised pilot. Recorded diagnostics pause during live testing. Port 4173 is serving the viewer.
