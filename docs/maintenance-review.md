# Maintenance holdout review

On 13 December 2026 the independent Codex reviewer `/root/maintenance_review` accepted fixture SHA-256 `ae0b7b835ceef7e70c1c6ab727aba561c1b60a1bce0d7db43ac35d95c1ea0ba9` for one FULL study. The digest covers `JSON.stringify(maintenance)` in [workloads.cjs](../follow-up/unification/matched/workloads.cjs). Neither frozen product changed during review. The reviewer found 28 median and two replication cases in retained live results and no previous use of maintenance. The search cannot establish use outside the retained record.

The first review withheld approval for `ad291408869e08185e3ea0e8161449dcadc5e9aa87f271563809a1057b4c3f9d`. Reversing the caller's array, dropping the decoded ID or accepting an empty ID on an object each passed all 12 checks. Three original faults covered only part of the contract.

The revised fixture retains the two source modules, existing test, string compatibility and 12 hidden checks. It names each check and tests mixed records, zero quantities, ordering, arbitrary keys, fresh objects, validation and unchanged inputs. The prompt asks for tests of each requirement. The reference passed 12/12. Each of 15 defects failed its intended check. The submitted control suite passed twice on the reference and caught each seeded defect twice. The simulated scorecard held at 14 or 3 catches and at zero accepted work. Run `node --test follow-up/unification/tests/maintenance.test.cjs` to reproduce the grader checks.

Retire this holdout after diagnostic use. The review covers the fixture alone.
