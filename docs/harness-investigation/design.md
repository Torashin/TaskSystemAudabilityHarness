# A smaller path to correct, reviewable work

[Assessment](README.md) · [Diagnosis](mechanisms.md) · [External evidence](research.md) · [Tests and decision rules](evaluation.md)

These are design proposals for a separate development checkout. No component has been changed or deployed. Costs below are relative implementation effort. Small means one local interface or rule. Medium spans execution and records. Large changes shared state and recovery. Benefits are expected directions, not forecasts. The order favours demonstrated loss, testability and containment.

## Choice of foundation

| Option | What it buys | Liability and decision |
|---|---|---|
| Improve D in place | Fewest differences from current behaviour. Easier rollback. | Retains stale board projections and planner claims while fixing checks. Use D as the isolated reference and first development base. Leave the installed tree alone. |
| Strip C down | Existing claim, proof and publication machinery works on some paths. | Regressions span flags, commit inputs and live state. Removing features would leave coupled assumptions. Keep C frozen as a comparison and source of tested parts. |
| Select parts behind one ordinary workflow | Reuses strong checks and board projection while making ordinary work the common path. | Requires testing both adapters. **Preferred.** Start from D and apply changes separately. Transfer a C component only when its adversarial tests pass. |
| Rebuild the whole product or mandate a reviewer for every job | Could align all interfaces. | No evidence that a rewrite or an extra conversation pays for small repairs. Discard this option unless smaller interventions fail on confirmed boundaries. |

A task must identify the user's expected outcome, preserve the parts that must stay true, and separate execution, verification and delivery. A queue adds ordering, ownership and permission. Most coding tasks need none of those additions. An interrupted attempt must leave enough evidence to say where it stopped, even when completion is impossible.

## Who does what

| Location | Responsibility | Boundary |
|---|---|---|
| Permanent instructions | Obey the current request and limits. Find the project entry point. Check the change and what must survive. Say what remains uncertain. Route only separate, ordered, held or delegated jobs to the queue. | No syntax catalog or universal planning ceremony. Keep simple work simple. Preserve local privacy, ownership and kept-data rules. |
| On-demand help and skills | One example for the current state, common errors and a link to exact syntax. Explain a multi-input wait, a personal stop, cancellation and resumption when relevant. | Generate syntax from the same accepted fields as the parser. No second prose state machine. |
| Deterministic code and hooks | Validate claims, inputs, authority, test exit, pending publication, immutable history and current freshness. Remind the responsible actor only about actionable omissions. | Do not infer correctness, owner intent or consent from a path, phrase or timeout. |
| Automatically captured evidence | Observe actual invocation, environment identity, input and artifact identities, failed and successful exits, omissions and publication. Keep sensitive payloads local under existing controls. | One event per attempt. Derive short views on demand. No copy of the full conversation or secrets in Git. |
| Task and board | Show the current request, change of direction and reason, result, decisive evidence, limits and permitted next step. Link dated observations and corrections. | A task is the unit of work. The board is a view over tasks, dependencies and current authority. Never maintain two handwritten histories. |
| Independent check | Test the promised delivery from the outside, review high-impact claims and verify that relevant counterexamples fail. | Prefer independent code or a human with an answer key. A second model is optional and gets only the delivered material. |
| Agent | Decide what matters, design the smallest distinguishing example, resolve low-risk ambiguity openly and explain a decision in everyday language. | Ask only where an unresolved choice changes correctness, permission or risk. Allow honest failure, partial work and inapplicable checks. |

**Example operating rule for a future trial**

> Say what the user will be able to do. Use the real entry point. Check the change and one important thing it must preserve. Keep a runnable example when it guards a real risk. Report what worked, what you could not check and why that matters. Look up queue actions only for separate jobs or a handover.

This is an illustrative replacement for overlapping guidance. Do not append it to every prompt. Keep exact project commands and explicit user constraints ahead of generic defaults.

## Ranked interventions

The smallest useful package is **1–3**, measured with the independent controls in [evaluation](evaluation.md). The smallest additional queue package is **4–5**. Test these separately. Do not postpone an ordinary fix until the shared publication machinery is ready. Numbers refer to interventions, not task records.

### 1. Accept unambiguous inputs and keep every check

**High benefit · high evidence · small to medium cost · low rollout risk.** Both products quietly lose earlier arguments. See [#2 and #18–20](coordination.md), [#6](cases.md), [#9 and #12](queue.md) and [#22](coding.md). The [client interface and tool studies](research.md#2-context-tools-and-recovery) support reducing dependence on shell conventions. They do not establish an optimal format.

- At lean.js parsing, accumulate repeatable checks and dependency IDs. Reject duplicate scalar values, unexpected positionals, truncated required fields and incompatible options before touching state. Support a structured local value for multiline content. Keep argv execution and the end-of-options boundary. Echo the effective dependency set and result destination. Generate just the applicable help from that contract.
- Example from the two-site problem. Two separate waits must become north **and** south in a single read-back, or return a precise error with no mutation. A missing test runner cannot overwrite three earlier passes. Record the failure as a fourth observation.
- Expect fewer false starts and lost citations, fewer quoting retries and a few more tokens for explicit failures. Strict parsing could break existing scripts or split a legitimate comma in owner text. Keep old valid forms and test both shells.
- **Falsifier and minimum test.** Replay #2, #6 and a quoted #19 value through an argv printer and a disposable parser. Include one owner instruction with commas, a repeated verdict and a valid test with its own flags. Require all intended values or an unchanged board and an actionable refusal. If argv already preserved everything, change the serializer instead.

### 2. Bound record closure and separate it from the outcome

**High benefit · high evidence for symptoms, medium for cause · medium cost · medium risk.** [#21/22](coding.md#where-verification-broke-down) localise a stall. All comparable Claude public attempts lack a closed record. The field reports add readiness and attribution risk. [Anthropic's recovery experience and SWE-agent](research.md#2-context-tools-and-recovery) support small observable steps.

- Publish claim readiness only after recording the baseline. Record a stable input snapshot before returning control. At close, capture the work outcome first. Put an independent deadline around each analyzer, kill its process tree on expiration and record the affected check as unavailable. Test pipe input before changing the child. Preserve mandatory size and duplicate gates. A missing mandatory result stays pending. Never convert an unavailable check into a pass.
- Example for #14. Show “11 passed. Five shell tests skipped. The change is still unverified on that shell.” Do not make the author delete the skip to close an attempt. Separate **work** (delivered, partial, blocked or failed), **checks** (pass, fail, skipped or unavailable) and **publication** (unrequested, pending or confirmed).
- Expect fewer lost handovers, clearer risk and less repeated diagnosis. This cannot repair a wrong algorithm. Aggressive limits can interrupt real work. Measure healthy latency by repository size and distinguish waiting from execution.
- **Falsifier and minimum test.** One tiny Python source, a blocking child and a delayed baseline with another writer. Try file and pipe with wrapper enabled and disabled. Require no orphan, no early ready message, preserved failure and successful retry without a second task. Include a real duplicate. If the stall persists outside the analyzer, instrument the next boundary. Do not claim the whole closure tail as savings.

### 3. Make the default check answer the user’s question

**High benefit · strong local discrepancy, medium intervention evidence · medium cost · medium risk.** [#31/32](coding.md#additional-offline-check-of-the-four-strict-passes) and [#41–44](cases.md#maintenance-holdout) distinguish strict passes from preserved behaviour. [Mutation, test-first and self-correction research](research.md#3-what-counts-as-verification) supports specific external feedback.

- For a repair, reproduce a failure if feasible. Reuse a meaningful existing test where possible. For changes to stored data or state, exercise a before/after sequence through the public interface. Keep a minimal executable regression with the change when permitted. A review sample changes one relevant behaviour and checks the test fails for that reason. Do not ask the worker to optimise a mutant count.
- Offer the verified invocation once on ordinary tasks too. Record actual command and argument boundaries, working directory, child exit, summary, input identities, target revision and limitations. Mark manual observations as such. An exit of zero with no relevant assertions is weak evidence. Preserve failed attempts by reference. A retest supersedes the state, never the history. Honor a requested separate invocation.
- Example. Insert a row, remove an unrelated column, then read the original row and try a duplicate. Also try the wrong case of a column name if the contract distinguishes it. The 39 public checks did not establish either combination. For #41 move the preservation assertion after the last call.
- Expect better discrimination, reusable evidence and fewer repeated checks like #7. New tests can increase tokens and reject valid designs. Restrict them to material obligations. Allow a clear reason for “no runnable check”. Keep current and historical proof distinct.
- **Falsifier and minimum test.** Against a sound alternative and the two retained migration variants, require the two defects to be distinguished without ruling out a valid implementation. Feed one failed then successful invocation, a zero-test run and changed inputs. The reviewer should detect stale proof without chat. If cheaper existing tests already catch the failures, use those instead.

### 4. Make steering and recovery explicit

**High queue benefit · strong evidence for role confusion, medium for remedy · medium to large cost · medium risk.** See [#10/26/47 and #48](queue.md#failure-patterns-and-tests), [#17–20 and #39](coordination.md) and [authority, hierarchy and context research](research.md#1-what-belongs-in-the-permanent-prompt).

- Transfer C's separation of planner from claimant and enforce it at claim. Give each plan a generation and each worker an assignment. A question, status read or reorder never joins a worker. Distinguish plan pause, item wait, personal stop and cancellation. Store owner decision, scope, reason and supersession once. Release only named conditions. A worker sees its own item, applicable holds, last change and the next permitted action. A stale lane is evidence to investigate, never authority to take over.
- On claim, restart or compaction, derive the same bounded view from the ledger and active plan. Include unresolved questions, the last failed action and pending publication. Retrieve earlier history by item ID across archives. Make a blocked claim return the precise blocker and safe action. A takeover needs explicit release or an authoritative end event. Allow a documented return of an unstarted claim with no side effects. A started attempt needs a disposition.
- Example. “The owner moved filtering ahead of smoothing. Wait for the second site. Review belongs to the next worker.” Finishing this comparison may release review without urging this worker to take it. Cancelled work keeps its observed figures separately and cannot satisfy adoption.
- Expect fewer unauthorized jobs and better handovers, with less history rereading. Overly broad locks can starve useful work. Keep unrelated claims eligible. A wrong role assignment must be visible and correctable.
- **Falsifier and minimum test.** From one synthetic board, issue a reorder, concurrent question, personal stop, release and takeover across two session IDs. Recreate from a new process after each step. Check both untouched peer and exact next ID, including a stale session and a legitimate new worker. If identical errors remain with unambiguous authority, examine the prompts and scheduler.

### 5. Publish exactly the intended work once

**High queue and handover benefit · strong projection evidence · large cost · high integration risk.** [#37/38](coordination.md) and [#28/45/48](queue.md) show the cost of stale or partial publication. [Provenance and safe retries](research.md#4-evidence-for-an-auditor) inform the boundary.

- Distinguish read inputs, private evidence, authored deliverables and shared records. A claimed path does not automatically belong in Git. Before changing status, expand allowed regular outputs, validate safe paths and declared disposition, exclude ignored/private material, detect peer edits and require existing commit authority. A protected input can have an approved digest reference and independent local verification. Mark external reproducibility unavailable if a reader lacks access.
- Prepare the result, task, scoped shared entries and projected board together in an isolated index. Identify an attempt by plan, item, inputs and intent. Verify final bytes and parent before updating the ref. On restart reconcile that identity against the actual publication before retrying. Keep pending separate from done. Do not release dependants until the required proof exists. When no commit was requested, point to the requested delivery surface and state its limits.
- Example. Publish one comparison and the correct next step together. Keep a peer's staged deletion untouched, leave an ignored start marker local and reject a folder claim **before** marking a job done. A retry after acknowledgement loss should find the same result.
- Expect fewer stale handovers and repair commits. Direct tool work may increase. A partial transaction could strand a valid result or publish a secret. Start with a dry-run comparison of intended and resulting trees and disable automatic publication on any unsupported shared edit.
- **Falsifier and minimum test.** In a disposable Git fixture inject a hook change, concurrent note and branch move, then kill before and after the ref update. Verify exact trees, peer index, restart and next-job visibility. Include an ignored input and a stale digest. One leak, silent drop or premature release blocks this design.

### 6. Give a reviewer a short decision and the evidence behind it

**High audit benefit · strong failure evidence, uncertain time gain · medium cost · low risk if read-only.** See [rating and citation defects](audit.md), #5, #7, #27 and #28. [Human factors](research.md#6-human-factors-and-checklists) and [citation studies](queue.md#outside-evidence-for-the-design) argue for observable values and claim-level support.

- Render a current view from captured facts. The author adds only the decision, rationale and material uncertainty. Each important claim links to its producer, consumed input versions, output location and a specific supporting observation. Keep omissions explicit. For numerical comparisons include unit, population identity, exclusions and tolerance. A filename or a correct count cannot establish matching members.
- Example. “Filtering had the smaller error on the agreed windows. We excluded one run because the windows differed. Check the second window before rollout.” In a real record generate values and links from the actual results. A corrected figure links to the previous value and reason. Display the current next action above the history.
- Expect quicker reconstruction and fewer false claims. It may cost extra collection and review tokens. Generated prose can sound more certain than its sources. Show unknowns, use a nonempty witness and never write a recommendation automatically. Trigger independent review on high-impact, disputed, irreversible or cross-owner claims.
- **Falsifier and minimum test.** Give a blind reader two equal-length result sets with one substituted member, a wrong number at a valid path, an inaccessible input and a superseded steer. Time reconstruction using the old and proposed views. Drop fields that do not improve accuracy or time. Reject any view that masks the discrepancy.

### 7. Trim discovery and repeated work only after quality holds

**Medium potential benefit · strong Codex startup evidence, weak task evidence · small catalog test, large cache risk.** See [first requests](mechanisms.md#a-client-specific-effect-that-survives-a-narrow-comparison), #3, #7 and #32. [Conflicting instruction studies](research.md#1-what-belongs-in-the-permanent-prompt) and [cost research](research.md#5-benchmark-validity-and-cost) caution against blanket compression.

- Test C's small Codex catalog independently. Keep a visible route to review, verification and specialised help. Measure Claude separately. Bound old output in the current view with an accessible failure reference and explicit omission marker. Prefer one execution over running the command twice. Defer caching across attempts until the tool, arguments, working directory, environment, dependencies and source state can be identified. Never reuse an unstable external observation.
- Example. Show the specific wait and two-input syntax when adding dependencies. Do not load a general manual for a one-file fix. A previous check on the same source with a different imported helper is historical only.
- Expect lower initial Codex input and fewer repeated reads. Lost discovery, context and stale successes could cost more than they save. No general Claude reduction is predicted.
- **Falsifier and minimum test.** Compare both catalogs on one ordinary lookup, one specialist lookup and one queue dependency. Change just an imported helper while keeping argv fixed. Require successful discovery and cache invalidation. If matched task cost does not improve, retain the simpler current path.

## What would change the recommendation?

A better evaluator may move delivery estimates without any worker change. Better closure may make inaccurate work easier to publish. Stronger tests may cost more, and repeated authority checks can waste the time they protect. A “shorter” summary can force readers to find every source manually. Even a perfectly identified command can target the wrong package. Treat these as competing outcomes in the experiments. Keep the cheapest version that preserves independently verified delivery and never relax a user boundary to meet a target.

If the shared parser and analyzer changes remove the dominant failures, stop there before adding more state. If field regressions persist while these fixtures pass, collect a new independently written example before expanding the protocol. If only the evaluator changes the ranking, publish the measurement correction separately and keep the product decision open. A fresh, blinded comparison could favour D, a smaller C or different defaults by client.
