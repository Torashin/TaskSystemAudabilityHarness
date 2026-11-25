---
id: "35"
title: Study graders: failed references stop the grade, every attempt audited, steering rubric fixed, archives re-graded (audit fix 8)
status: done
session: 01a21319-05ae-7c30-b476-60baf055d6ee
files:
  - follow-up/study-003/e2e/grade2.cjs
  - follow-up/study-003/e2e/grade2.test.cjs
  - follow-up/study-004/e2e/quality.cjs
  - follow-up/study-004/e2e/grade4.cjs
  - follow-up/study-004/e2e/steer.json
  - follow-up/study-004/e2e/regrade.cjs
  - follow-up/study-004/regrade-2026-11-25.json
  - docs/queue-audit-validation.md
  - follow-up/study-004/e2e/quality.test.cjs
created: 2026-11-25
---
# Study graders: failed references stop the grade, every attempt audited, steering rubric fixed, archives re-graded (audit fix 8)

## Goal

No grade from a failed or missing reference; missing outputs reported apart from wrong ones; a missing timestamp fails the dependency check; the quality audit covers every attempt and checks the row against the committed file; the window-4 point needs the equivalence recognised and no duplicate run; the proposal check accepts the idea on either filter; all 8 archives re-graded old against new.

## Plan

1. grade2: truths per-item files, exit status, throw on failure; numbers() and depsRespected() exported. 2. quality: items from every experiment folder; failed items graded on cause; row hash or blob against the committed file; number near 'error'. 3. steer.json + grade4: equivalence regex and notRun; idea on mean or median. 4. grade2.test.cjs: reference failure, missing timestamp, missing vs wrong. 5. regrade.cjs: b29ad52 graders against fixed ones on all 8 archives; save the diff. 6. Record what changed.

## Files

- docs/queue-audit-validation.md (+5 -0, 177 lines)
- follow-up/study-003/e2e/grade2.cjs (+40 -11, 150 lines)
- follow-up/study-003/e2e/grade2.test.cjs (+34 -0, 34 lines)
- follow-up/study-004/e2e/grade4.cjs (+12 -7, 131 lines)
- follow-up/study-004/e2e/quality.cjs (+52 -11, 154 lines)
- follow-up/study-004/e2e/quality.test.cjs (+21 -0, 21 lines)
- follow-up/study-004/e2e/regrade.cjs (+31 -0, 31 lines)
- follow-up/study-004/e2e/steer.json (+2 -2, 30 lines)
- follow-up/study-004/regrade-2026-11-25.json (+516 -0, 516 lines)

## Checked

- `node --test follow-up/study-003/e2e/grade2.test.cjs follow-up/study-004/e2e/quality.test.cjs -> 6 passed; node follow-up/study-004/e2e/regrade.cjs <earlier graders> <eight run directories> -> regraded all 8 archives; git diff --check -> no whitespace errors`
- cost: 16 min from begin to finish; Claude tokens priced as 914,308 input tokens (input ×1: 34; cache write ×1.25: 0, ×2: 39,524; cache read ×0.1: 6,987,860; output ×5: 27,288); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.62 (was 0.62)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 371 words
- repo structure, begin → now: code files 297 → 300; lines 44,156 → 44,317; median length 94 → 92; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,689; internal imports 297 → 300; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

none
