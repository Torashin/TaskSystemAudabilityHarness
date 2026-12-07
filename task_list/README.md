# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress: none.

Finished, newest first (25 of 59 in done/):
- [84](done/84_amend_the_unification_plan_after_the_second_review.md) Amend the unification plan after the second review (2026-12-07 11:05)
- [83](done/83_integrate_the_path_guard_review_and_plan_model_uni.md) Integrate the path-guard review and plan model unification (2026-12-07 09:30)
- [82](done/82_release_decision_for_the_repaired_candidate.md) Release decision for the repaired candidate (2026-12-07 03:59)
- [81](done/81_five_more_public_coding_rounds_queue_only_candidat.md) Five more public coding rounds: queue-only candidate against deployed (2026-12-07 03:57)
- [80](done/80_codex_ordinary_coding_on_the_release_tree.md) Codex ordinary coding on the release tree (2026-12-07 02:23)
- [79](done/79_claude_code_ordinary_coding_on_the_release_tree_an.md) Claude Code ordinary coding on the release tree and deployed (2026-12-07 01:44)
- [78](done/78_harder_public_coding_task_for_the_queue_only_profi.md) Harder public coding task for the queue-only profile (2026-12-07 01:41)
- [77](done/77_claude_code_queue_run_on_the_repaired_candidate.md) Claude Code queue run on the repaired candidate (2026-12-07 00:43)
- [76](done/76_queue_runs_on_the_fixed_candidate.md) Queue runs on the fixed candidate (2026-12-07 00:37)
- [73](done/73_model_driven_research_queue_on_the_repaired_candid.md) Model-driven research queue on the repaired candidate and deployed (2026-12-07 00:37)
- [75](done/75_put_the_wait_for_go_rule_in_the_always_loaded_code.md) Put the wait-for-go rule in the always-loaded Codex instructions (2026-12-06 23:27)
- [74](done/74_tell_the_queue_only_codex_worker_to_pause_and_wait.md) Tell the queue-only Codex worker to pause and wait for the owner's go (2026-12-06 22:54)
- [72](done/72_repair_fyld_queue_handoffs_and_candidate_profile_g.md) Repair FYLD queue handoffs and candidate profile guidance (2026-12-06 20:18)
- [71](done/71_use_the_wide_eyed_octopus_for_the_readme_cover.md) Use the wide-eyed octopus for the README cover (2026-11-28 00:25)
- [70](done/70_place_the_approved_octopus_cover_in_the_root_readm.md) Place the approved octopus cover in the root README (2026-11-27 23:47)
- [56](done/56_prepare_the_next_coding_and_queue_tests_offline.md) Prepare the next coding and queue tests offline (2026-11-27 15:28)
- [55](done/55_supply_only_the_state_a_long_running_worker_needs.md) Supply only the state a long-running worker needs (2026-11-27 14:41)
- [54](done/54_separate_record_closure_from_queue_membership.md) Separate record closure from queue membership (2026-11-27 14:27)
- [53](done/53_name_the_regression_test_and_commit_in_each_record.md) Name the regression test and commit in each record (2026-11-27 14:21)
- [52](done/52_freeze_the_everyday_stock_and_pure_ecc_profiles.md) Freeze the everyday, stock and pure ECC profiles (2026-11-27 14:13)
- [51](done/51_organise_the_study_worktrees_and_finalise_the_next.md) Organise the study worktrees and finalise the next harness plan (2026-11-27 13:33)
- [69](done/69_use_the_octopus_clerk_for_the_readme_cover.md) Use the octopus clerk for the README cover (2026-11-27)
- [68](done/68_style_the_harness_readme.md) Style the harness README (2026-11-27)
- [67](done/67_show_the_new_queue_session_document.md) Show the new queue session document (2026-11-27)
- [66](done/66_protect_running_bash_scripts_from_edits.md) Protect running Bash scripts from edits (2026-11-27)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/, 16 in queue/.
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
