# Keep the task log and cut the startup cost

27 November 2026. Keep `3677d38` deployed while testing a smaller everyday profile. The first change I would make is to which skills and agents Claude sees when it opens a chat. Keeping the task tools, writing instructions and quality checks, I removed **83% of the first-request size gap against stock** in a local probe. The next decision depends on tokens per completed coding job and whether someone else can verify the work.

## What the overnight run earns

The two campaigns contain 84 distinct scored cases and 210 successful session starts. Their meters recorded at least 87.47 million raw tokens. Five incomplete meters were all in queue cases. In the four-way campaign, 91–93% of raw tokens were cache reads. The CLI’s dollar figure is an estimate on a subscription account. The actual quota saving from a smaller profile still needs a live measurement. [Overnight report](../../study6-contained-retest/follow-up/study-006/results/overnight-report.md)

| Four-way coding results, four cases per setup | Stock | Deployed | Session-page candidate | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| Committed fixes passed | 4 | 4 | 3 | 3 |
| Fresh maintainer passed | 4 | 4 | 3 | 3 |
| Closed task records | 0 | 4 | 4 | 0 |
| Blind reader passed every check | 3 | 1 | 2 | 2 |
| Raw tokens across all roles | 3.27M | 4.40M | 4.79M | 3.71M |

The extra context shows up on a task with no coding or bookkeeping. Each delivery case used three model calls and two tool calls. Stock averaged **65,626 raw tokens** and deployed averaged **115,025**. In coding, the original workers alone used 1.66M on stock and 3.13M on deployed. All four stock and deployed fixes also passed the later maintenance change. [Four-way results](../../../TaskSystemAudabilityHarness/private/study-006-contained-13/four-way-results.json)

All four deployed readers found the cause, the code and a qualifying regression test. Three lost credit on an additional reference that did not resolve, such as `old_linekit.py` or the module name `test_linekit`. Only one of the four deployed task records named a qualifying test. None contained the fix commit ID. The cheaper audit improvement is to put the exact test path, test name, command and result in the existing `Checked` line. Where a commit was requested, its ID can be taken from Git once it exists. [Reader grader](../../study6-contained-retest/follow-up/study-006/e2e/packet.cjs) · [Example completed record](../../../TaskSystemAudabilityHarness/private/study-006-contained-13/coding-records/r1-ordinary-deployed-current.md)

This was one parser. Its reader clarity ratings were 3 or 4 for both stock and deployed. Earlier, on six different Codex tasks run once each, the lean harness scored 5.92/8 for audit against stock’s 3.58 and had zero new duplicate blocks against five. Stock scored slightly higher for writing clarity. Keep the code checks for the next trial and judge plain English directly. [Study 2 results](../FINDINGS.md#resized-study-2-result-13-october-2026)

## What can come out of every chat

The delivery startup receipts list 255 skills for deployed and 17 for stock. The deployed installer also exposes 50 custom agent definitions. I used the study’s Claude Code 2.1.332 executable, an empty project, fresh profiles and one identical prompt. A local endpoint measured the UTF-8 bytes in the first request’s instructions, tool definitions and messages, then rejected it. No request reached a model. All profiles sent the same 39,038 bytes of tool definitions. The deployed repeat reproduced the original size exactly. [Archived size measurements and measurement script](../archives/study-006-decision-evidence.zip)

| Startup profile | First-request bytes |
| --- | ---: |
| Stock | 59,385 |
| Deployed | 104,543 |
| Specialist skills listed by name, custom agents available | 86,870 |
| Specialist skills available by slash command, custom agents available | 80,168 |
| Specialist skills listed by name, custom agents loaded per project | 73,864 |
| Specialist skills available by slash command, custom agents loaded per project | **67,162** |

The last row is **35.8% smaller than deployed and 13.1% above stock**. It retains automatic discovery for the queue skill and protects every skill name present in stock. The specialist commands are still available when asked for. Listing specialists by name costs another 6,702 bytes if automatic selection matters. These are measured first-request bytes. The live coding trial will establish total tokens, calls and outcomes.

To reproduce the last row, take the non-stock skill names from the deployed startup receipt and the command filenames from its installer. Exclude all stock skill names and `experiment-queue`. Set the resulting 316 entries to `user-invocable-only` in `skillOverrides`. Leave the 50 custom agents out of the default profile and make them available to projects that use them. The task CLI, queue skill, writing instructions and output style matched the full copy byte for byte. The hook configuration matched and all 66 selected record, hook, duplicate and file-size tests passed. [Archived profile builder and test results](../archives/study-006-decision-evidence.zip) · [Claude Code skill settings](https://code.claude.com/docs/en/skills#override-skill-visibility-from-settings)

## What would change the deployment decision

**Run six short cases per new setup.** Give the smaller profile and pure Everything Claude Code two delivery probes each, then two ordinary and two concurrent coding cases with the frozen model, prompts, budgets, stock maintainer and blind reader. Use a clean upstream ECC install and record its revision, install profile and hook setting. The overnight plugin comparator was Superpowers. The existing stock and deployed receipts are controls for the unchanged fixtures. [Frozen protocol](../../study6-contained-retest/follow-up/study-006/protocol.json) · [Upstream ECC install profiles](https://github.com/affaan-m/ECC#advanced-install-options)

**Set the price of a qualifying result.** Require all four fixes, intact peer work and passing maintenance. On those four cases, a 15% saving against deployed’s 4,396,977 raw tokens puts the limit at **3,737,430 tokens**. Count every role and every failed attempt. Use the same threshold when deciding whether a saving alone justifies switching.

**Test the everyday work you care about.** Give the finalists, including stock, the same additional multi-file task and explicitly ask for a log and plain-English handover. Credit any durable record from which a reader can locate and rerun the cited test, explain the change and identify what is left. Check the diff for duplicated logic, unnecessary modules and oversized files. Ask a fresh maintainer for one small change. Choose the cheapest setup that delivers those outcomes. [Writing and code rubric](../../study6-contained-retest/docs/haiku-harness-benchmark.md#language-style-and-code-quality)

**Keep the queue decision open.** The current harnesses saved the plan in 4/4 cases and their owner chats started zero runs. Stock saved it in 0/2 and its owner chats started four runs. No setup completed the whole queue. All 14 deferred holds across both campaigns went unexercised. Before another queue comparison, arrange for work to be waiting through a restart and keep the grader’s trial logs outside the chats’ view. [Overnight queue results](../../study6-contained-retest/follow-up/study-006/results/overnight-report.md#queue-ownership-and-restarts)

For a close-only handover, adopting the record should leave the runner list intact. Explicit takeover should enrol the new runner. Explicit departure should release only that worker. All eight harness closures changed the list, but only **five of eight** met every other close check. The other three also missed the required follow-up question under the frozen grader. Holding the other evidence fixed, correcting membership would recover two of four current cases and three of four historical cases. Stale membership also accounted for three failed departure checks in the current batch and one historically. These behaviours can be tested locally before another live queue run. [Handover grader](../../study6-contained-retest/follow-up/study-006/e2e/scenarios.cjs) · [Historical results](../../../TaskSystemAudabilityHarness/private/study-006-contained-13/historical-results.json)
