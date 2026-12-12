---
id: "102"
title: Publish three harness branches and define the release tests
status: done
session: 01a26b83-c432-7163-bdeb-658631fdea89
files:
  - README.md
  - docs/worktrees.md
  - docs/qualification.md
  - kept-data/MANIFEST.md
created: 2026-12-12
---
# Publish three harness branches and define the release tests

## Goal

Match dev to the live PC and candidate to the repaired harness with a measurable release rule

## Plan

1. Verify histories and preserve tips. 2. Publish branch differences and test criteria. 3. Verify remote trees and local tests.

## Files

- README.md (+3 -1, 556 lines)
- docs/qualification.md (+52 -0, 52 lines)
- docs/worktrees.md (+3 -1, 55 lines)
- follow-up/fyld-queue/benchmark.cjs (+190 -0, 190 lines)
- follow-up/fyld-queue/benchmark.test.cjs (+132 -0, 132 lines)
- follow-up/fyld-queue/capability-costs.html (+264 -0, 264 lines)
- follow-up/fyld-queue/capability-costs.json (+1 -0, 1 lines)
- follow-up/fyld-queue/capability-view.tmpl (+264 -0, 264 lines)
- follow-up/fyld-queue/capability_catalog.py (+145 -0, 145 lines)
- follow-up/fyld-queue/capability_costs.py (+292 -0, 292 lines)
- follow-up/fyld-queue/claim-hint.json (+198 -0, 198 lines)
- follow-up/fyld-queue/claim-trial.cjs (+66 -0, 66 lines)
- follow-up/fyld-queue/comparison.json (+546 -0, 546 lines)
- follow-up/fyld-queue/decision-grade.cjs (+340 -0, 340 lines)
- follow-up/fyld-queue/decision-grade.test.cjs (+109 -0, 109 lines)
- follow-up/fyld-queue/decision-lines.cjs (+36 -0, 36 lines)
- follow-up/fyld-queue/decision-report.cjs (+172 -0, 172 lines)
- follow-up/fyld-queue/decision-report.test.cjs (+74 -0, 74 lines)
- follow-up/fyld-queue/decision-trace.cjs (+81 -0, 81 lines)
- follow-up/fyld-queue/decision-trace.test.cjs (+45 -0, 45 lines)
- follow-up/fyld-queue/decision.cjs (+233 -0, 233 lines)
- follow-up/fyld-queue/decision.test.cjs (+78 -0, 78 lines)
- follow-up/fyld-queue/decision/claim.json (+438 -0, 438 lines)
- follow-up/fyld-queue/decision/close-once.json (+244 -0, 244 lines)
- follow-up/fyld-queue/decision/coding-pair.json (+286 -0, 286 lines)
- follow-up/fyld-queue/decision/decision.json (+204 -0, 204 lines)
- follow-up/fyld-queue/decision/four-way-review.md (+39 -0, 39 lines)
- follow-up/fyld-queue/decision/gpt-readiness.json (+1641 -0, 1641 lines)
- follow-up/fyld-queue/decision/gpt/grades.json (+1675 -0, 1675 lines)
- follow-up/fyld-queue/decision/gpt/queue.json (+2272 -0, 2272 lines)
- follow-up/fyld-queue/decision/gpt/research.json (+5826 -0, 5826 lines)
- follow-up/fyld-queue/decision/gpt/variant-steps.json (+764 -0, 764 lines)
- follow-up/fyld-queue/decision/gpt/variants.json (+89 -0, 89 lines)
- follow-up/fyld-queue/decision/grades.json (+1474 -0, 1474 lines)
- follow-up/fyld-queue/decision/queue-assign.json (+571 -0, 571 lines)
- follow-up/fyld-queue/decision/research.json (+649 -0, 649 lines)
- follow-up/fyld-queue/decision/reverse-repair.json (+428 -0, 428 lines)
- follow-up/fyld-queue/decision/reverse.json (+802 -0, 802 lines)
- follow-up/fyld-queue/decision/safe-commit.json (+244 -0, 244 lines)
- follow-up/fyld-queue/finish-gates.json (+62 -0, 62 lines)
- follow-up/fyld-queue/first-pass.json (+45 -0, 45 lines)
- follow-up/fyld-queue/fixture.cjs (+94 -0, 94 lines)
- follow-up/fyld-queue/four-way/audit.json (+228 -0, 228 lines)
- follow-up/fyld-queue/four-way/grades.json (+731 -0, 731 lines)
- follow-up/fyld-queue/four-way/ordinary.json (+223 -0, 223 lines)
- follow-up/fyld-queue/four-way/preflight.json (+76 -0, 76 lines)
- follow-up/fyld-queue/four-way/profiles.json (+2819 -0, 2819 lines)
- follow-up/fyld-queue/four-way/protocol.json (+48 -0, 48 lines)
- follow-up/fyld-queue/four-way/receipts/fyld-four-KqiFrJ/r1-ordinary-stock.json (+585 -0, 585 lines)
- follow-up/fyld-queue/four-way/receipts/fyld-four-Uscy7B/r1-audit-stock.json (+590 -0, 590 lines)
- follow-up/fyld-queue/four-way/receipts/fyld-four-lAj4NT/r1-research-stock.json (+1056 -0, 1056 lines)
- follow-up/fyld-queue/four-way/research.json (+621 -0, 621 lines)
- follow-up/fyld-queue/gpt-decision.cjs (+222 -0, 222 lines)
- follow-up/fyld-queue/gpt-decision.test.cjs (+105 -0, 105 lines)
- follow-up/fyld-queue/gpt-four-way-grade.cjs (+165 -0, 165 lines)
- follow-up/fyld-queue/gpt-four-way-profile.cjs (+242 -0, 242 lines)
- follow-up/fyld-queue/gpt-four-way-report.cjs (+142 -0, 142 lines)
- follow-up/fyld-queue/gpt-four-way-report.test.cjs (+49 -0, 49 lines)
- follow-up/fyld-queue/gpt-four-way-skills.cjs (+44 -0, 44 lines)
- follow-up/fyld-queue/gpt-four-way-starts.cjs (+88 -0, 88 lines)
- follow-up/fyld-queue/gpt-four-way-workloads.cjs (+48 -0, 48 lines)
- follow-up/fyld-queue/gpt-four-way.cjs (+292 -0, 292 lines)
- follow-up/fyld-queue/gpt-four-way.test.cjs (+176 -0, 176 lines)
- follow-up/fyld-queue/gpt-profile.cjs (+129 -0, 129 lines)
- follow-up/fyld-queue/gpt-readiness.cjs (+142 -0, 142 lines)
- follow-up/fyld-queue/gpt-research-identity.cjs (+6 -0, 6 lines)
- follow-up/fyld-queue/gpt-rpc.cjs (+64 -0, 64 lines)
- follow-up/fyld-queue/gpt-session.cjs (+190 -0, 190 lines)
- follow-up/fyld-queue/gpt-variant.cjs (+86 -0, 86 lines)
- follow-up/fyld-queue/gpt-variant.test.cjs (+72 -0, 72 lines)
- follow-up/fyld-queue/linux-board.json (+449 -0, 449 lines)
- follow-up/fyld-queue/meter-coverage.json (+42 -0, 42 lines)
- follow-up/fyld-queue/model-brief.json (+98 -0, 98 lines)
- follow-up/fyld-queue/native-check.cjs (+74 -0, 74 lines)
- follow-up/fyld-queue/native-check.json (+65 -0, 65 lines)
- follow-up/fyld-queue/owner-controls.json (+49 -0, 49 lines)
- follow-up/fyld-queue/regrade.cjs (+78 -0, 78 lines)
- follow-up/fyld-queue/regression.json (+483 -0, 483 lines)
- follow-up/fyld-queue/test_capability_costs.py (+154 -0, 154 lines)
- follow-up/fyld-queue/variant-receipts.cjs (+130 -0, 130 lines)
- follow-up/fyld-queue/variant-receipts.test.cjs (+29 -0, 29 lines)
- follow-up/fyld-queue/worker-brief.json (+380 -0, 380 lines)
- follow-up/overnight-2026-12-04/README.md (+21 -0, 21 lines)
- follow-up/overnight-2026-12-04/inspect.cjs (+32 -0, 32 lines)
- follow-up/overnight-2026-12-04/read1.cjs (+32 -0, 32 lines)
- follow-up/overnight-2026-12-04/run.cjs (+213 -0, 213 lines)
- follow-up/overnight-2026-12-04/run.test.cjs (+58 -0, 58 lines)
- follow-up/overnight-2026-12-04/stage.cjs (+82 -0, 82 lines)
- kept-data/.gitattributes (+2 -0, 2 lines)
- kept-data/2026-12-04-candidate.json (+22 -0, 22 lines)
- kept-data/2026-12-04-first-preflight.json (+80 -0, 80 lines)
- kept-data/2026-12-04-freeze.json (+199 -0, 199 lines)
- kept-data/2026-12-04-inventory.md (+54 -0, 54 lines)
- kept-data/2026-12-04-overnight.md (+61 -0, 61 lines)
- kept-data/2026-12-04-read1.json (+46 -0, 46 lines)
- kept-data/2026-12-04-resume.json (+67 -0, 67 lines)
- kept-data/2026-12-04-runtime.json (+31 -0, 31 lines)
- kept-data/2026-12-05-coding-replay.json (+240 -0, 240 lines)
- kept-data/2026-12-05-coding-replay.zip (+0 -0, 0 lines)
- kept-data/2026-12-05-final-evidence.zip (+0 -0, 0 lines)
- kept-data/2026-12-05-final-qualification.json (+278 -0, 278 lines)
- kept-data/2026-12-05-four-way-luna.md (+48 -0, 48 lines)
- kept-data/2026-12-05-fyld-luna-evidence.zip (+0 -0, 0 lines)
- kept-data/2026-12-05-fyld-luna-results.json (+3700 -0, 3700 lines)
- kept-data/2026-12-05-fyld-preflight.json (+177 -0, 177 lines)
- kept-data/2026-12-05-luna-comparison.json (+1197 -0, 1197 lines)
- kept-data/2026-12-05-luna-evidence.zip (+0 -0, 0 lines)
- kept-data/MANIFEST.md (+23 -0, 92 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 440 passed, 2 skipped. Validator passed 21 checks. Qualification tests passed 52 of 54. Live and repaired harness trees match dev and candidate.` (no check named; accepted after one refusal)
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/fyld-queue/benchmark.test.cjs::the common grade requires a correct repair, a real green and a committed citation, follow-up/fyld-queue/benchmark.test.cjs::a native adoption and its hashed receipt are scored separately from the common handoff, follow-up/fyld-queue/benchmark.test.cjs::the reversed block requires valid profiles and a metered handoff, follow-up/fyld-queue/benchmark.test.cjs::a command and its paired tool result corroborate the check, including the verified child process, follow-up/fyld-queue/benchmark.test.cjs::the offline judge distinguishes a known repair, the seeded sign error and invalid submissions, follow-up/fyld-queue/benchmark.test.cjs::the follow-up needs a committed receipt bound to both inputs and one green per completed artifact, follow-up/fyld-queue/benchmark.test.cjs::the dispatcher gives both clean workers identical runnable briefs, follow-up/fyld-queue/benchmark.test.cjs::an interrupted meter reserves the full allowance even when the provider reported a partial price, and 60 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.63 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 6 in 2505 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 417 → 460; lines 56,368 → 61,599; median length 92; 90th percentile length 271 → 269; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,824 → 3,856; internal imports 553 → 652; import cycles 3 → 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/lean-board.js (by 29 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Pinned Codex host and WSL grader are missing. Three-branch accuracy and token trials remain open. Routing stays on hold.
