# Median calibration dashboard

13 December 2026 | Task 115 | Offline qualification

This pilot measures elapsed time for four ordinary median repairs at a time. Product scores stay on the [closed FULL dashboard](benchmark-dashboard.md). Its last 24 cases remain unattempted.

## Frozen inputs

| Product | Commit | Harness tree |
|---|---|---|
| Deployed | c423e6bfdc340fa17f584050b0f4f4b2425f33fe | b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8 |
| Candidate | 1ab06c4bf21b0ac4967396b2f07ffcee4b3aff66 | 482b6f3748a499780488025ef537c9271d695c80 |

Each client uses high effort and fresh history. Codex 0.177.3 runs GPT-6-luna. Claude Code 2.1.332 runs Haiku 5.5. Provider caching stays enabled. The ordinary QUICK prompt SHA-256 is `841f70a86d5024306e7abbb36e79e939e8352f69246c0e87f0d7b7d155134d5f`. Each case needs seven checks, three detected defects, a passing reference test, observed test execution, committed code and a closed record.

## Dry schedule

Read each ID as `median-1-<repeat>-<provider>-ordinary-<arm>`. The repeat, provider and arm below give the ordered IDs.

| Round | Repeat | Width | Provider and arm in launch order |
|---|---|---:|---|
| 1 | 1 | 1 | codex dev |
| 2 | 1 | 1 | claude candidate |
| 3 | 1 | 1 | codex candidate |
| 4 | 1 | 1 | claude dev |
| 5 | 2 | 2 | codex candidate, claude dev |
| 6 | 2 | 2 | codex dev, claude candidate |
| 7 | 3 | 4 | codex dev, claude candidate, codex candidate, claude dev |

Allow 300 seconds for setup, 300 per round and 45 per case for overhead. That gives 49 minutes against 74 serially. The 55-minute admission cutoff, 59-minute deadline, one-minute margin and watchdog all use the original clock. The estimate is 2.64 million tokens. Reserve USD 0.12 per Codex case and USD 0.30 per Claude case, up to USD 2.52 overall including USD 0.72 for Codex. Provider meters can arrive after spend.

## Offline evidence

Runner SHA-256 `060ae50a03a1ada95ba63e4aa23a5e73fc33a4084e0f25a35a68ff43ca933044` includes the independent audit. Both frozen builds passed validation and two smoke scenarios each. The four-client probe collected 12 samples over 55.1 seconds. Its largest observed process CPU share was 9.67%. Maximum RAM growth was 155 MB and free disk fell by up to 1.92 GB. These measure startup only.

The unification and viewer suites passed 169 tests with one skip for a historical Codex version. The pinned inventory passed. The simulation sealed all 12 cases. A separate 76-case rehearsal kept a blocked checkpoint on its own build. Controller kills covered four active workers, a partial receipt, one sealed peer and the gap between rounds. Recovery rejected a live owner and a corrupted archive. A Chromium check showed four active cases. Regrading historical median evidence matched both clients.

## Admission and evidence

One controller holds the lock, reserves the remaining stage and records starts before launch. Each worker has private tools, a repository, a profile and logs. The native clients use private standard streams. No worker listener is required. The Codex app server receives only the benchmark access token and account ID over its pipe. The client reports both memory features disabled. Claude receives the memory environment setting and an explicit setting checked by its startup control channel.

The controller samples host and process data every five seconds. It includes WSL and Docker in the process sample. For each resource it uses the largest observed demand per concurrent case from offline startup and earlier rounds. RAM demand uses the largest growth in private bytes, committed bytes or decline in available bytes. Disk covers at least 1 GiB per remaining case including tool copies and archives. Admission leaves 20% CPU over at least 30 seconds, 2 GiB available and commit headroom, and 2 GiB free disk. A missing measurement or a failed margin stops progression.

The [recovery instructions](benchmark-recovery.md) describe the single campaign. Each round requires native usage, unique sessions, regrading from archives and positive common worker time. Review records bind the receipt hashes. Compare wall time only for equal accepted work with complete evidence. One observation per combination cannot separate stage order from cache warming or establish repeatability.
