# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress: none.

Finished, newest first (25 of 92 in done/):
- [117](done/117_publish_the_research_and_separate_local_benchmark_.md) Publish the research and separate local benchmark files from project history (2026-12-13 21:39)
- [116](done/116_investigate_the_frozen_harness_comparison_and_desi.md) Investigate the frozen harness comparison and design the next evaluation (2026-12-13 21:38)
- [115](done/115_calibrate_isolated_parallel_median_cases.md) Calibrate isolated parallel median cases (2026-12-13 21:04)
- [114](done/114_plan_parallel_benchmark_calibration_and_handoff.md) Plan parallel benchmark calibration and handoff (2026-12-13 20:33)
- [112](done/112_verify_candidate_handovers_and_recoverable_matched.md) Verify candidate handovers and recoverable matched benchmarks (2026-12-13 20:20)
- [113](done/113_build_a_local_benchmark_viewer_and_isolated_trial_.md) Build a local benchmark viewer and isolated trial playground (2026-12-13 13:11)
- [111](done/111_select_and_rehearse_multi_agent_problems_for_full.md) Select and rehearse multi-agent problems for FULL (2026-12-12 23:21)
- [110](done/110_fix_finish_guidance_and_result_links_and_validate_.md) Fix finish guidance and result links and validate the first FULL problem (2026-12-12 22:37)
- [109](done/109_run_quick_against_deployed_and_review_the_candidat.md) Run QUICK against deployed and review the candidate (2026-12-12 22:11)
- [108](done/108_run_the_three_way_quick_pilot_and_publish_the_prim.md) Run the three way QUICK pilot and publish the primary result (2026-12-12 21:43)
- [107](done/107_calibrate_matched_benchmarks_and_verify_offline_re.md) Calibrate matched benchmarks and verify offline readiness (2026-12-12 21:15)
- [106](done/106_write_the_benchmark_overhaul_and_readiness_plan_fo.md) Write the benchmark overhaul and readiness plan for a fresh session (2026-12-12 20:46)
- [105](done/105_bound_quick_and_full_elapsed_time_while_keeping_ma.md) Bound QUICK and FULL elapsed time while keeping matched coverage (2026-12-12 20:40)
- [104](done/104_repair_and_calibrate_matched_benchmark_comparisons.md) Repair and calibrate matched benchmark comparisons (2026-12-12 20:22)
- [103](done/103_record_the_benchmark_review_and_define_quick_and_f.md) Record the benchmark review and define quick and full comparisons (2026-12-12 19:42)
- [102](done/102_publish_three_harness_branches_and_define_the_rele.md) Publish three harness branches and define the release tests (2026-12-12 18:39)
- [101](done/101_pin_the_repaired_candidate_and_the_53_trial_schedu.md) Pin the repaired candidate and the 53 trial schedule (2026-12-08 09:12)
- [100](done/100_release_decision_for_the_unified_candidate.md) Release decision for the unified candidate (2026-12-08 09:02)
- [99](done/99_queue_handoff_from_a_plain_request_on_both_models.md) Queue handoff from a plain request on both models (2026-12-08 09:01)
- [98](done/98_research_queue_owner_controls_on_both_models.md) Research-queue owner controls on both models (2026-12-08 09:01)
- [97](done/97_public_coding_on_both_models_8_runs_each.md) Public coding on both models, 8 runs each (2026-12-08 09:01)
- [96](done/96_ordinary_coding_on_both_models_both_fixtures.md) Ordinary coding on both models, both fixtures (2026-12-08 09:01)
- [95](done/95_startup_size_per_assistant_and_pin_the_tree_for_th.md) Startup size per assistant, and pin the tree for the paid runs (2026-12-07 16:21)
- [94](done/94_port_every_paid_check_to_both_assistants_and_dry_c.md) Port every paid check to both assistants and dry-check the ports (2026-12-07 16:16)
- [93](done/93_parity_tests_on_installed_homes_that_fail_if_the_m.md) Parity tests on installed homes that fail if the models' harnesses split again (2026-12-07 15:48)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/, 7 in queue/.
<!-- task.js board: end -->

This board tracks preparation, running and analysis of the harness study. Each record names its code scope, verification and receipts. State is recorded in frontmatter and in the containing folder: `open`, `pending_review`, `closed` or `archive`.

## Sequence

Work these in order. `node C:/Users/jkind/.claude/task-system/task.js ready --next` reads this table (ids in bold; struck-through ids are not worked directly).

| Order | Task | Depends on | Who can do it |
|---|---|---|---|
| — | ~~**00**~~ — [Measure the shared harness (Study 1)](pending_review/00_harness_experiments.md) | — | done; owner review |
| — | ~~**01**~~ — [Compare stock, task-only and full (Study 2 parent)](open/01_compare_stock_task_only_and_full.md) | — | parent record; work happens in 02–06 |
| — | ~~**02**~~ — [Build the isolated pilot runner](pending_review/02_build_the_isolated_pilot_runner.md) | — | done 2026-10-12 (pending_review: no git repo) |
| 2 | ~~**03**~~ — [Build and calibrate the two pilot tasks](pending_review/03_build_and_calibrate_the_two_pilot_tasks.md) | — | done 2026-10-12 (pending_review: no git repo to checkpoint) |
| — | ~~**04**~~ — [Define the value measures and blind review](pending_review/04_define_the_value_measures_and_blind_review.md) | — | done 2026-10-12 (pending_review: no git repo) |
| — | ~~**05**~~ — [Run the pilot](pending_review/05_run_the_pilot.md) | 02, 03, 04 | done 2026-10-12; isolation leak found, see FINDINGS.md |
| — | ~~**06**~~ — [Analyse the pilot and size Study 2](pending_review/06_analyse_the_pilot_and_size_study_2.md) | 05 | done 2026-10-12; owner approved the resized study 2026-10-13 |
| — | ~~**09**~~ — [Lean setup and new measures in the tooling](closed/09_add_the_lean_setup_and_new_measures_to_the_study_2.md) | — | done 2026-10-13 |
| — | ~~**10**~~ — [Choose and calibrate the six tasks](closed/10_choose_and_calibrate_the_six_tasks_for_the_resized.md) | 09 | done 2026-10-13 |
| — | ~~**11**~~ — [Run the resized Study 2](pending_review/11_run_the_resized_study_2_stock_and_lean_on_six_task.md) | 10 | done 2026-10-13; owner decision on the full reference runs |
| — | ~~**12**~~ — [Analyse the resized study and decide](closed/12_analyse_the_resized_study_2_and_decide_on_the_lean.md) | 11 | done 2026-10-13: lean meets the rule; owner chose to release it as harness v2 |
| — | ~~**13**~~ — [Update FINDINGS with the lean harness as built](closed/13_update_findings_with_the_lean_harness_as_built_bef.md) | 12 | done 2026-10-13; harness versioning continues in the harness board (tasks 20-23) |

**Source of truth:** [../FINDINGS.md](../FINDINGS.md) holds the current findings, research and proposed lean harness (owner, 2026-10-12). Update it first when results change.

## Handing work between Claude and GPT

The work moves between two assistants. Either one must be able to pick it up cold from this folder alone.

1. **Starting:** run `task.js list` from the study root. If a task is `in_progress`, continue it; otherwise run `task.js ready --next` and `task.js start <id>`. Read that task's **Current state** section first: it holds the exact next action, the last test run and its result, and any open decisions.
2. **While working:** only one task is `in_progress`. Add any new file to that task's `files:` list before writing it. Never edit or delete evidence from an attempted pilot run; a failed run is data.
3. **Stopping (every session, even mid-task):** rewrite the task's **Current state** section so it stands alone:
   - `- Last test: <command> -> exit <n>` (or `none run`)
   - `- Next action: <one concrete step a newcomer can do without asking>`
   - `- Open decisions: <questions for the owner, or none>`
   - `- Handoff note: <anything surprising, who worked last (Claude/GPT), date>`
4. **Owner decisions** go in the task under `## Clarifications` with the date. Do not decide an open owner question yourself; leave it in Open decisions and work on something not blocked by it.
5. **Budget:** the pilot may spend at most about 25M total tokens across all model sessions, including reviewer calls. The runner keeps the running total in `follow-up/study-002/results/budget.json`. Check it before launching any paid session.

## Tools

Use `node C:/Users/jkind/.claude/task-system/task.js list` and `lint` from the study root to inspect this board. Move records through the CLI so folder and frontmatter agree. The [study README](../README.md) explains Study 1's design and results; [follow-up/README.md](../follow-up/README.md) explains why Study 2 exists.

The study folder has no outer Git repository. Each experiment repository has its own frozen baseline commit. The shared harness source lives at `C:/Users/jkind/.agents/harness` (its own Git repository); the pilot copies it per run and never edits it.
