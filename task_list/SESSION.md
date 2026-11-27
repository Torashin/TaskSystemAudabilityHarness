# Queue session

Updated by task.js when the queue changes. Queue: 1 ready, 0 taken, 2 waiting, 1 done, 3 proposed. So far: 1 item, 10 min, 1,166,639 priced tokens.

## End goal

### Project goal

Keep a usable task log, plain English and maintainable code at close to stock cost, including work that spans compaction and restarts.

### Session target

Build and test the offline adjustments from 3677d38 in this worktree: profile, record references, ownership and context. James released them on 27 November 2026. Live model runs stay held until he reviews.

### Done looks like

Choose separate everyday and long-session defaults from independently verified whole jobs and complete token meters. The acceptance rules and release steps are in PLAN.md.

### Owner steers

- 2026-11-27 14:01, owner: "make the necessary changes to improve the harness based on what we've learned so far. Improve auditability, structure, language and context management but reduce token usage as much as possible. Get started with implementing the plan, respond when review is needed and we're ready to run more tests". Changed: Released the offline stages: profile, ownership and context, plus a new record item for the test and commit references. coding, endurance and decision stay proposed until the owner approves live model runs.

## Now

- nothing running

## Decisions and open questions, newest first

- profile (task 52): Drift from Study 6 is -149 to -239 bytes per profile; only folder paths differ and their counts are in profiles.json, so the cause is inferred, not proven. test_install_version.js was not run here: it needs a clone of harness-history.bundle at deploy.

## Done, newest first

- **profile Freeze the everyday, stock and pure ECC profiles**: measured (2026-11-27 14:13, task 52, 10 min, 1,166,639 priced tokens, finish refused 1 time). Candidate 2022194 hides 316 specialist skills and commands behind slash commands and stops linking 50 custom agents. Its first request is 66,928 bytes: 35.8% below deployed (104,304) and 13.0% above stock (59,236). Pure ECC v2.2.3 sends 101,592 bytes with 313 skills and 73 agents; instructions, style, task CLI, queue skill and hooks match deployed. Results: follow-up/study-007/results/profiles.json.

## Next

1. record Name the regression test and commit in each record

## Proposed, waiting for the queue session

- coding Measure routine coding, records and plain English
- endurance Compare native goals over compaction, restart and handover
- decision Select daily and long-session defaults

## Waiting on you

- nothing

## Waiting on other items

- ownership Separate record closure from queue membership: waits on profile (needs a result: follow-up/study-007/results/profiles.json is not committed yet)
- context Supply only the state a long-running worker needs: waits on profile (needs a result: follow-up/study-007/results/profiles.json is not committed yet)

## Stage updates

### Release

Planning is complete. All six stages are proposals. No stage is running. The worker records the owner's release before starting the agreed scope.

