# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress:
- [96](open/96_ordinary_coding_on_both_models_both_fixtures.md) Ordinary coding on both models, both fixtures (session 01a2510a, begun 2026-12-07)

Finished, newest first (25 of 72 in done/):
- [98](done/98_resolve_installed_hook_paths_under_restricted_wind.md) Resolve installed hook paths under restricted Windows accounts (2026-12-08 08:43)
- [97](done/97_resolve_installed_task_cli_dependencies_through_di.md) Resolve installed task CLI dependencies through directory junctions (2026-12-08 08:23)
- [95](done/95_startup_size_per_assistant_and_pin_the_tree_for_th.md) Startup size per assistant, and pin the tree for the paid runs (2026-12-07)
- [94](done/94_port_every_paid_check_to_both_assistants_and_dry_c.md) Port every paid check to both assistants and dry-check the ports (2026-12-07)
- [93](done/93_parity_tests_on_installed_homes_that_fail_if_the_m.md) Parity tests on installed homes that fail if the models' harnesses split again (2026-12-07)
- [92](done/92_one_installer_for_both_assistants.md) One installer for both assistants (2026-12-07)
- [91](done/91_hide_a_second_installed_harness_from_a_scratch_cod.md) Hide a second installed harness from a scratch Codex home (2026-12-07)
- [90](done/90_shared_coding_rule_preserve_allowed_inputs_and_run.md) Shared coding rule: preserve allowed inputs and run the worked example (2026-12-07)
- [89](done/89_one_queue_guide_for_both_assistants_keeping_every_.md) One queue guide for both assistants, keeping every owner control (2026-12-07)
- [88](done/88_one_skill_listing_rule_hide_the_same_skills_from_c.md) One skill-listing rule: hide the same skills from Codex as from Claude Code (2026-12-07)
- [87](done/87_submission_probe_explicit_list_absolute_paths_pars.md) Submission probe: explicit list, absolute paths, parsed job records (2026-12-07)
- [86](done/86_let_a_worker_relay_the_owner_s_reorder_without_tak.md) Let a worker relay the owner's reorder without taking the rank from the owner (2026-12-07)
- [85](done/85_one_instruction_file_for_claude_code_and_codex.md) One instruction file for Claude Code and Codex (2026-12-07)
- [84](done/84_amend_the_unification_plan_after_the_second_review.md) Amend the unification plan after the second review (2026-12-07)
- [83](done/83_integrate_the_path_guard_review_and_plan_model_uni.md) Integrate the path-guard review and plan model unification (2026-12-07)
- [82](done/82_release_decision_for_the_repaired_candidate.md) Release decision for the repaired candidate (2026-12-07)
- [81](done/81_five_more_public_coding_rounds_queue_only_candidat.md) Five more public coding rounds: queue-only candidate against deployed (2026-12-07)
- [80](done/80_codex_ordinary_coding_on_the_release_tree.md) Codex ordinary coding on the release tree (2026-12-07)
- [79](done/79_claude_code_ordinary_coding_on_the_release_tree_an.md) Claude Code ordinary coding on the release tree and deployed (2026-12-07)
- [78](done/78_harder_public_coding_task_for_the_queue_only_profi.md) Harder public coding task for the queue-only profile (2026-12-07)
- [77](done/77_claude_code_queue_run_on_the_repaired_candidate.md) Claude Code queue run on the repaired candidate (2026-12-07)
- [76](done/76_queue_runs_on_the_fixed_candidate.md) Queue runs on the fixed candidate (2026-12-07)
- [75](done/75_put_the_wait_for_go_rule_in_the_always_loaded_code.md) Put the wait-for-go rule in the always-loaded Codex instructions (2026-12-06 23:27)
- [74](done/74_tell_the_queue_only_codex_worker_to_pause_and_wait.md) Tell the queue-only Codex worker to pause and wait for the owner's go (2026-12-06 22:54)
- [72](done/72_repair_fyld_queue_handoffs_and_candidate_profile_g.md) Repair FYLD queue handoffs and candidate profile guidance (2026-12-06 20:18)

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
