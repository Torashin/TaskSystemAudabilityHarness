# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress: none.

Finished, newest first (25 of 119 in done/):
- [144](done/144_fix_finish_crashing_in_a_folder_that_is_not_a_git_.md) Fix finish crashing in a folder that is not a Git repository (2026-12-22 14:30)
- [143](done/143_let_files_inherited_from_upstream_grow_past_the_si.md) Let files inherited from upstream grow past the size limit (2026-12-21 10:07)
- [142](done/142_shorten_the_wizard_tick_list_help.md) Shorten the wizard tick-list help (2026-12-19 22:55)
- [141](done/141_plain_help_lines_under_the_wizard_s_tick_lists.md) Plain help lines under the wizard's tick lists (2026-12-19 22:52)
- [140](done/140_put_install_choices_first_in_the_wizard_skills_ste.md) Put install choices first in the wizard skills step (2026-12-19 22:43)
- [139](done/139_make_the_wizard_s_skills_by_source_screen_readable.md) Make the wizard's skills-by-source screen readable (2026-12-19 22:13)
- [138](done/138_list_installed_skills_with_their_descriptions.md) List installed skills with their descriptions (2026-12-19 21:26)
- [137](done/137_remove_59_broken_or_off_topic_skills_and_make_the_.md) Remove 59 broken or off-topic skills and make the wizard install only what the harness needs (2026-12-19 21:20)
- [136](done/136_skill_assessment_spreadsheet_on_google_drive.md) Skill assessment spreadsheet on Google Drive (2026-12-19 19:46)
- [135](done/135_hide_and_trim_harness_skills_in_the_isolated_profi.md) Hide and trim harness skills in the isolated profile (2026-12-19 19:01)
- [134](done/134_add_starting_sets_and_a_language_picker_to_the_wiz.md) Add starting sets and a language picker to the wizard's skills step (2026-12-19)
- [133](done/133_show_typed_answers_in_the_install_wizard.md) Show typed answers in the install wizard (2026-12-19)
- [132](done/132_give_each_assistant_its_own_skills_and_group_wizar.md) Give each assistant its own skills and group wizard skills by source (2026-12-19)
- [131](done/131_make_the_existing_install_menu_say_plainly_what_ea.md) Make the existing-install menu say plainly what each choice does (2026-12-19)
- [130](done/130_uninstall_isolated_coding_profiles_from_the_wizard.md) Uninstall isolated coding profiles from the wizard (2026-12-19)
- [129](done/129_let_the_install_wizard_modify_replace_or_uninstall.md) Let the install wizard modify, replace or uninstall an existing install (2026-12-19)
- [128](done/128_add_an_interactive_install_wizard.md) Add an interactive install wizard (2026-12-19)
- [127](done/127_add_installer_options_for_an_install_wizard.md) Add installer options for an install wizard (2026-12-19)
- [119](done/119_renumber_duplicated_record_ids_after_the_branch_me.md) Renumber duplicated record ids after the branch merge (2026-12-15)
- [118](done/118_fit_finish_output_and_instructions_to_non_coding_w.md) Fit finish output and instructions to non-coding work (2026-12-15)
- [126](done/126_skip_harness_ignore_paths_in_finish_checks.md) Skip .harness-ignore paths in finish checks (2026-12-14)
- [125](done/125_complete_isolated_profile_migration.md) Complete isolated profile migration (2026-12-13)
- [124](done/124_offer_isolated_or_system_wide_installation.md) Offer isolated or system-wide installation (2026-12-13)
- [117](done/117_publish_the_research_and_separate_local_benchmark_.md) Publish the research and separate local benchmark files from project history (2026-12-13)
- [116](done/116_investigate_the_frozen_harness_comparison_and_desi.md) Investigate the frozen harness comparison and design the next evaluation (2026-12-13)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/, 5 in queue/.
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
