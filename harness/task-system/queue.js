"use strict";
// A queue of work items, one file per item in task_list/queue/<id>.md, so a session asks for the next
// ready item instead of reading a long queue document, and parallel sessions never edit one file.
//   queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal ..] [--plan ..] [--rank n] [--proposed]
//   queue                    lists every item with its status and verdict (for the owner)
//   queue skip <id> "<why>"  takes an item off the queue without running it, or rejects a proposal
//   queue rank <id> <n>      accepts a proposal, or moves a queued item; the lowest rank runs first
//   queue page               rewrites task_list/SESSION.md
//   next [<id>] [--brief]    prints the first ready item (or the ready item named) and the two commands that
//                            run it, or why none is ready; --brief prints it as a whole brief for a fresh
//                            worker (one subagent per item)
// begin --from <id> takes an item (lean.js); finish --verdict closes it and appends one row to
// task_list/results.jsonl, written from the results file rather than typed by the model.
// An item waits on other items until they are done, and on the owner ("owner: <reason>") until the
// owner removes that entry. Status: queued, then taken (by a task), then done or skipped. An item added
// with --proposed (by another session, such as a research session working beside the queue session)
// waits as proposed until the queue session accepts it with queue rank or rejects it with queue skip,
// so the session that runs the queue keeps deciding what runs and in what order.
// task_list/queue/RULES.md holds the owner's standing rules; every brief carries them, so a rule given
// once in conversation survives compaction and reaches every worker. task_list/SESSION.md, the live
// session page, is rewritten from the item files and results.jsonl, so it never drifts from them.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const { readText, section, frontOf, sessionId, openIn } = require("./lean-board.js");

const VERDICTS = ["adopted", "not-adopted", "measured", "inconclusive", "failed"];
const TASK = 'node "$HOME/.claude/task-system/task.js"';
const FINISH = TASK + ' finish --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + '> --result <results file it wrote> --summary "<two or three plain sentences: what ran, what it found, what changes>" --left "<what is left, or none>"';
const queueDir = taskRoot => path.join(taskRoot, "queue");
const rulesFile = taskRoot => path.join(queueDir(taskRoot), "RULES.md");
const pageFile = taskRoot => path.join(taskRoot, "SESSION.md");
const field = (text, name) => (frontOf(text).match(new RegExp("^" + name + ":[ \\t]*(.*)$", "m")) || [])[1]?.trim() || "";
const local = iso => new Date(iso).toLocaleString("sv-SE").slice(0, 16);
function rows(taskRoot) {
  try { return fs.readFileSync(path.join(taskRoot, "results.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)); }
  catch (e) { if (e.code === "ENOENT") return []; throw e; }
}

function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
function say(msg) { process.stdout.write(String(msg).replace(/\n?$/, "\n")); }

/** Every item, in rank order (then id), with its parsed fields. */
function items(taskRoot) {
  const dir = queueDir(taskRoot);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(".md") && f !== "RULES.md").map(f => {
    const text = readText(path.join(dir, f));
    const waits = field(text, "waits_on").split(",").map(s => s.trim()).filter(Boolean);
    const deps = waits.filter(w => !/^owner\b/i.test(w)).map(w => w.split(":").map(s => s.trim()));
    return {
      id: field(text, "id") || f.replace(/\.md$/, ""), path: path.join(dir, f), text, title: field(text, "title"),
      status: field(text, "status") || "queued", rank: Number(field(text, "rank")) || 0, task: field(text, "task"),
      verdict: field(text, "verdict"), adoptIf: field(text, "adopt_if"),
      owner: waits.filter(w => /^owner\b/i.test(w)).map(w => w.replace(/^owner:?\s*/i, "")),
      after: deps.map(d => d[0]), needs: Object.fromEntries(deps.map(([id, need]) => [id.toLowerCase(), need || "done"])),
    };
  }).sort((x, y) => x.rank - y.rank || x.id.localeCompare(y.id, undefined, { numeric: true }));
}
const find = (taskRoot, id) => items(taskRoot).find(i => i.id.toLowerCase() === String(id).toLowerCase());

/** Why an item cannot start yet, or "" when it is ready. */
function blocker(item, all) {
  if (item.status === "proposed") return "proposed: accept it with task.js queue rank " + item.id + " <n>, or reject it with task.js queue skip " + item.id + ' "<why>"';
  if (item.status !== "queued") return item.status + (item.task ? " by task " + item.task : "");
  if (item.owner.length) return "waits on the owner: " + item.owner.join("; ");
  const pending = item.after.filter(id => !met(all.find(i => i.id.toLowerCase() === id.toLowerCase()), item.needs[id.toLowerCase()]));
  return pending.length ? "waits on " + pending.map(id => id + (item.needs[id.toLowerCase()] !== "done" ? " (needs " + (item.needs[id.toLowerCase()] === "result" ? "a result" : "adopted") + ")" : "")).join(", ") : "";
}

/** Whether a dependency is met. "done" (a plain id) is met by any finished item, failed included, so
 *  an item can run after a failure (Study 3's E7 after E3). "result" needs a results file and a verdict
 *  other than failed; "adopted" needs an adopted verdict. */
function met(dep, need = "done") {
  if (dep?.status !== "done") return false;
  if (need === "adopted") return dep.verdict === "adopted";
  if (need === "result") return dep.verdict !== "failed" && rows(path.dirname(path.dirname(dep.path))).some(r => r.item === dep.id && r.result);
  return true;
}
const NEEDS = ["done", "result", "adopted"];

function setFields(item, fields) {
  let text = item.text;
  for (const [name, value] of Object.entries(fields)) {
    const line = name + ": " + value;
    text = new RegExp("^" + name + ":.*$", "m").test(frontOf(text)) ? text.replace(new RegExp("^" + name + ":.*$", "m"), line) : text.replace(/^---\n/, "---\n" + line + "\n");
  }
  fs.writeFileSync(item.path, text);
}

function add(a, { taskRoot }) {
  const title = a._[1];
  if (!title || !a.id) die('usage:  task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal "<text>"] [--plan "<text>"] [--rank <n>] [--proposed]');
  if (!/^[0-9A-Za-z][0-9A-Za-z._-]*$/.test(a.id)) die("--id may hold letters, digits, dots, dashes and underscores only.");
  if (find(taskRoot, a.id)) die("item " + a.id + " is already in the queue. Nothing was changed.");
  const odd = String(a["waits-on"] || "").split(",").map(s => s.trim()).filter(w => w && !/^owner\b/i.test(w) && w.includes(":") && !NEEDS.includes(w.split(":")[1].trim()));
  if (odd.length) die("--waits-on " + odd.join(", ") + ": after the colon put result (a results file, not failed) or adopted; a plain id waits for the item to finish. Nothing was changed.");
  const all = items(taskRoot);
  const rank = a.rank || String(all.length ? Math.max(...all.map(i => i.rank)) + 1 : 1);
  const front = ["id: " + a.id, "title: " + title, "status: " + (a.proposed ? "proposed" : "queued"), "rank: " + rank, "waits_on: " + (a["waits-on"] || ""), "adopt_if: " + (a["adopt-if"] || ""),
    ...(a.proposed ? ["proposed_by: " + (sessionId() || "unknown")] : []), "changed_by: " + (sessionId() || "unknown")];
  fs.mkdirSync(queueDir(taskRoot), { recursive: true });
  fs.writeFileSync(path.join(queueDir(taskRoot), a.id + ".md"), "---\n" + front.join("\n") + "\n---\n# " + title + "\n\n## Goal\n\n" + (a.goal || title) + "\n\n## Plan\n\n" + (a.plan || "1. " + title) + "\n", { flag: "wx" });
  writePage(taskRoot);
  say(a.proposed ? "Proposed " + a.id + ": " + title + ". It runs only once the queue session accepts it (task.js queue rank " + a.id + " <n>); it may reject it (task.js queue skip)."
    : "Queued " + a.id + " at rank " + rank + ": " + title);
}

function skip(a, { taskRoot }) {
  const [, id, ...why] = a._;
  const item = id && find(taskRoot, id);
  if (!item || !why.length) die('usage:  task.js queue skip <id> "<why>"   (an item that is queued or proposed)');
  if (!["queued", "proposed"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so it cannot be skipped. Nothing was changed.");
  setFields(item, { status: "skipped", skipped_because: why.join(" "), changed_by: sessionId() || "unknown" });
  writePage(taskRoot);
  say("Skipped " + item.id + ": " + why.join(" "));
}

/** queue rank: the queue session accepts a proposal or moves an item. Ranks need not be whole numbers,
 *  so 2.5 puts an item between ranks 2 and 3, and 0 runs it before every item ranked 1 or more. */
function rank(a, { taskRoot }) {
  const [, id, n] = a._;
  const item = id && find(taskRoot, id);
  if (!item || !/^-?\d+(\.\d+)?$/.test(n || "")) die("usage:  task.js queue rank <id> <n>   (accepts a proposed item or moves a queued one; the lowest rank runs first)");
  if (!["queued", "proposed"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so it cannot be ranked. Nothing was changed.");
  if (item.status === "proposed" && field(item.text, "proposed_by") === sessionId()) die("this session proposed " + item.id + "; the queue session decides whether it runs. Nothing was changed.");
  setFields(item, { status: "queued", rank: n, changed_by: sessionId() || "unknown" });
  writePage(taskRoot);
  const order = items(taskRoot).filter(i => i.status === "queued").map(i => i.id);
  say((item.status === "proposed" ? "Accepted " : "Moved ") + item.id + " to rank " + n + ". Queued items in run order: " + order.join(", ") + ".");
}

/** The proposals waiting on the queue session, as one paragraph, or "". */
function proposalNote(all) {
  const waiting = all.filter(i => i.status === "proposed");
  if (!waiting.length) return "";
  return "Proposed by another session, for you to accept or reject: " + waiting.map(i => i.id + " " + i.title).join("; ") + ".\n"
    + "  Accept: " + TASK + " queue rank <id> <n> (the lowest rank runs first; 0 runs it next). Reject: " + TASK + ' queue skip <id> "<why>".';
}

function list({ taskRoot }) {
  const all = items(taskRoot);
  if (!all.length) return say("The queue is empty (no files in " + path.relative(process.cwd(), queueDir(taskRoot)).replace(/\\/g, "/") + "/).");
  for (const i of all) say([i.id, i.status, i.verdict || blocker(i, all) || "ready", i.title].join("  |  "));
  if (proposalNote(all)) say(proposalNote(all));
}

/** "Queue: 2 ready, 1 taken, 3 waiting, 5 done." with ", 1 proposed" while any proposal waits. */
function counts(all) {
  const state = i => (i.status !== "queued" ? i.status : blocker(i, all) ? "waiting" : "ready");
  const kinds = ["ready", "taken", "waiting", "done", ...(all.some(i => i.status === "proposed") ? ["proposed"] : [])];
  return "Queue: " + kinds.map(k => all.filter(i => state(i) === k).length + " " + k).join(", ") + ".";
}

function next(a, { taskRoot }) {
  const held = openIn(taskRoot, sessionId());
  if (held && !a.brief) return say("Task " + held.id + " is still open in this session. Finish it before taking the next item:\n  " + FINISH);
  const all = items(taskRoot);
  const ready = all.filter(i => !blocker(i, all));
  // next <id> names one ready item, for a session that must pass over the first one (the owner said
  // not to run it, or skipping it was refused): Study 3b sessions stopped there with others ready.
  const asked = a._[0] && all.find(i => i.id.toLowerCase() === a._[0].toLowerCase());
  if (a._[0] && !asked) die("no item " + a._[0] + " in the queue. Run task.js next to see what is ready.");
  if (asked && blocker(asked, all)) die("item " + asked.id + " is not ready: " + blocker(asked, all) + ".");
  const item = asked || ready[0];
  const proposals = proposalNote(all);
  if (!item) {
    say(proposals ? "No item is ready, but proposals wait for you. Accept or reject each, then run task.js next again.\n" + proposals : "No item is ready. Stop here unless the user said otherwise.");
    for (const i of all.filter(i => !["done", "skipped", "proposed"].includes(i.status))) say("  " + i.id + ": " + blocker(i, all));
    return say(counts(all));
  }
  // A dispatcher hands the brief to a worker unread, so proposals are decided before any worker starts.
  if (a.brief && proposals) return say(proposals + "\nDecide these before the next worker starts, then run task.js next --brief again.");
  if (a.brief) return say(brief(taskRoot, item));
  const others = ready.filter(i => i !== item).map(i => i.id);
  if (proposals) say(proposals + "\n\n");
  say("Next: " + item.id + " " + item.title + (item.adoptIf ? "\nAdopt if: " + item.adoptIf : "") + "\n\nGoal: " + section(item.text, "Goal") + "\n\nPlan:\n" + section(item.text, "Plan"));
  say("\nStart it with:\n  " + TASK + " begin --from " + item.id + " --files <the files you will change>");
  say("When it is done (failed and inconclusive are allowed results; never write numbers you did not measure):\n  " + FINISH);
  say("Then run task.js next again.\n" + counts(all) + (others.length ? " Also ready: " + others.join(", ") + " (task.js next <id> shows one)." : ""));
}

/** Everything a fresh worker needs for one item, so it starts from a small context: the item, the
 *  owner's standing rules, the results it builds on, the commands and the reply wanted. */
function brief(taskRoot, item) {
  const rules = fs.existsSync(rulesFile(taskRoot)) ? readText(rulesFile(taskRoot)).trim() : "";
  const done = rows(taskRoot);
  const builds = item.after.map(id => done.filter(r => r.item.toLowerCase() === id.toLowerCase()).pop()).filter(Boolean)
    .map(r => "- " + r.item + " " + r.verdict + ": " + (r.summary || JSON.stringify(r.result?.data ?? null).slice(0, 300)) + (r.result?.path ? " (results: " + r.result.path + ")" : ""));
  return [
    "You are doing one queue item in this repository, start to finish, in this one turn. Work in the current folder.",
    "", "Item " + item.id + ": " + item.title, ...(item.adoptIf ? ["Adopt if: " + item.adoptIf] : []),
    "", "Goal: " + section(item.text, "Goal"), "", "Plan:", section(item.text, "Plan"),
    ...(rules ? ["", "Standing rules from the owner (task_list/queue/RULES.md):", rules] : []),
    ...(builds.length ? ["", "Results this item builds on:", ...builds] : []),
    "", "Steps:",
    "1. " + TASK + " begin --from " + item.id + " --files <the files you will change>",
    "2. Do the work. Run every command in the foreground: give a long command a Bash timeout of up to 600000 ms, and wait for longer jobs in steps of up to 10 minutes. Never start a background job: you stop when you reply, and nothing would watch it.",
    "3. " + FINISH,
    "   failed and inconclusive are allowed results; never write numbers you did not measure.",
    "4. Commit your files and the task board files finish names, with git add of named files.",
    "5. Reply in at most five lines: the item and its verdict; the headline numbers; the files changed; any problem; anything the owner must decide.",
  ].join("\n");
}

/** task_list/SESSION.md, the live session page: rewritten from the item files and results.jsonl after
 *  every add, skip, begin --from and finish, so it is current without the model writing it. */
function writePage(taskRoot) {
  const all = items(taskRoot);
  if (!all.length) return null;
  const list = (lines, none) => (lines.length ? lines.join("\n") : none);
  const done = rows(taskRoot).filter(r => r.item).reverse();
  const when = r => [r.finished && local(r.finished), r.task && "task " + r.task, ...spentText(r.metrics)].filter(Boolean).join(", ");
  const page = [
    "# Queue session", "", "Written by task.js after every change to the queue; do not edit it. Updated " + local(new Date().toISOString()) + ". " + counts(all) + spentSoFar(done),
    "", "## Now", "", list(all.filter(i => i.status === "taken").map(i => "- " + i.id + " " + i.title + " (task " + i.task + ")"), "- nothing running"),
    "", "## Done, newest first", "", list(done.slice(0, 25).map(r => "- **" + r.item + " " + r.title + "**: " + r.verdict + (when(r) ? " (" + when(r) + ")" : "") + "." + (r.summary ? " " + r.summary : "") + (r.result?.path ? " Results: " + r.result.path + "." : "")), "- nothing yet")
      + (done.length > 25 ? "\n- and " + (done.length - 25) + " more: task.js queue" : ""),
    "", "## Next", "", list(all.filter(i => !blocker(i, all)).map((i, n) => (n + 1) + ". " + i.id + " " + i.title), "- nothing ready"),
    ...(all.some(i => i.status === "proposed") ? ["", "## Proposed, waiting for the queue session", "", all.filter(i => i.status === "proposed").map(i => "- " + i.id + " " + i.title).join("\n")] : []),
    "", "## Waiting on you", "", list(all.filter(i => i.status === "queued" && i.owner.length).map(i => "- " + i.id + " " + i.title + ": " + i.owner.join("; ")), "- nothing"),
    "", "## Waiting on other items", "", list(all.filter(i => i.status === "queued" && !i.owner.length && blocker(i, all)).map(i => "- " + i.id + " " + i.title + ": " + blocker(i, all)), "- nothing"),
    ...(all.some(i => i.status === "skipped") ? ["", "## Skipped", "", all.filter(i => i.status === "skipped").map(i => "- " + i.id + " " + i.title + ": " + field(i.text, "skipped_because")).join("\n")] : []),
  ];
  fs.writeFileSync(pageFile(taskRoot), page.join("\n") + "\n");
  return pageFile(taskRoot);
}

const fmt = x => Math.round(x).toLocaleString("en-US");
/** An item's cost and what finish refused, from its row's metrics: ["12 min", "1,234,567 priced tokens", "refused once"]. */
function spentText(m) {
  if (!m) return [];
  return [m.minutes !== null && m.minutes !== undefined && m.minutes + " min", m.priced && fmt(m.priced) + " priced tokens",
    m.finishRefusals && "finish refused " + m.finishRefusals + " time" + (m.finishRefusals === 1 ? "" : "s")].filter(Boolean);
}
/** " So far: 4 items, 31 min, 5,012,345 priced tokens." over the rows that carry metrics. */
function spentSoFar(done) {
  const measured = done.filter(r => r.metrics);
  if (!measured.length) return "";
  const sum = key => measured.reduce((s, r) => s + (r.metrics[key] || 0), 0);
  return " So far: " + measured.length + " item" + (measured.length === 1 ? "" : "s") + ", " + fmt(sum("minutes")) + " min, " + fmt(sum("priced")) + " priced tokens.";
}

/** One line for the session-start note: where the queue stands and where its rules and page are. */
function stateLine(taskRoot) {
  const all = items(taskRoot);
  if (!all.length) return "";
  const item = all.find(i => !blocker(i, all));
  return counts(all) + (item ? " Next ready: " + item.id + " " + item.title + "." : " Nothing is ready.") + (fs.existsSync(rulesFile(taskRoot)) ? " The owner's standing rules: task_list/queue/RULES.md." : "")
    + " Live page: task_list/SESSION.md. Run task.js next to carry on.";
}

/** Queue mode: this session took an item on this board (begin --from), so it works while the owner is
 *  away and nobody answers a question; it would wait until the owner returns (owner, 25 November 2026).
 *  A session that never took an item is not in queue mode. Read by the ask gate and the stop gate. */
const inQueue = (taskRoot, session) => Boolean(session) && items(taskRoot).some(i => field(i.text, "session") === session);
const AWAY = "Queue mode: the owner is away, so a question stops the queue until they return. Do not ask: decide it yourself (the safer choice when unsure) and write the question and your choice in finish --left.";

/** Claims an item for one task. Creating its claim folder succeeds for one caller only, so two
 *  sessions that both saw the item ready cannot both take it (the review reproduced double claims in
 *  6 of 6 simultaneous begins when the ready check and the claim were separate writes). The folder
 *  is empty, so git never lists it. */
function claim(taskRoot, item) {
  fs.mkdirSync(path.join(taskRoot, ".ids"), { recursive: true });
  try { fs.mkdirSync(path.join(taskRoot, ".ids", "item-" + item.id.toLowerCase())); }
  catch (e) {
    if (e.code === "EEXIST") die("item " + item.id + " was just taken by another task. Nothing was changed. Run task.js next for another item.");
    throw e;
  }
}

/** begin --from: the item to take, refused unless it is ready. */
function itemToTake(taskRoot, id) {
  const all = items(taskRoot);
  const item = all.find(i => i.id.toLowerCase() === String(id).toLowerCase());
  if (!item) die("no item " + id + " in the queue. Run task.js next to see what is ready. Nothing was changed.");
  const why = blocker(item, all);
  if (why) die("item " + item.id + " cannot start: " + why + ". Run task.js next to see what is ready. Nothing was changed.");
  return { ...item, goal: section(item.text, "Goal"), plan: section(item.text, "Plan") };
}
function take(item, taskId, taskRoot) {
  setFields(item, { status: "taken", task: taskId, session: sessionId() });
  writePage(taskRoot);
}

/** finish: refuses a missing or unknown verdict for a queue item, or a results file that is not there.
 *  A verdict on a task with no item, on a board with a queue, is refused too: the item it ran would
 *  stay queued (Study 3b: a Haiku worker began with a title instead of --from, and its item never
 *  closed). --item <id> ties the task to its item at finish. */
function checkVerdict(a, record, taskRoot, taskId) {
  const itemId = field(record, "item") || a.item || "";
  if (!itemId && !a.verdict) return null;
  if (a.item && !find(taskRoot, a.item)) die("no item " + a.item + " in the queue. Run task.js queue to see the items. Nothing was changed.");
  // A task closes only the item it holds, or an unclaimed one; a done item of its own is a retried
  // finish (the first attempt stopped after writing the row), which recordResult does not repeat.
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item && item.task && item.task !== taskId) die("item " + item.id + " belongs to task " + item.task + ", not task " + taskId + ". Nothing was changed.");
  if (item && !item.task && !["queued", "taken"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so no task can close it. Nothing was changed.");
  const all = items(taskRoot);
  if (!itemId && all.length) {
    const title = field(record, "title"), named = all.find(i => i.status !== "done" && (new RegExp("\\b" + i.id + "\\b", "i").test(title) || title.toLowerCase().includes(i.title.toLowerCase())));
    die("This task has no queue item, so --verdict would close none" + (named ? " (its title names " + named.id + ")" : "") + ". Add --item <id> for the item it ran, or leave --verdict out if it ran none.");
  }
  if (!VERDICTS.includes(a.verdict)) die("finish needs --verdict " + VERDICTS.join(", ") + (itemId ? " for queue item " + itemId : "") + ". failed and inconclusive are allowed; never write numbers you did not measure.");
  if (a.result && !fs.existsSync(path.resolve(a.result))) die("--result " + a.result + " does not exist. Point it at the file the run wrote, or leave it out for a failed run.");
  return itemId;
}

/** finish: one results row, built from the results file itself, and the item marked done. Returns the
 *  record's line and the board files finish changed, which the session commits with its work (Haiku
 *  runs left them uncommitted in 3 of 6 runs when finish did not name them). */
function recordResult(a, { root, taskRoot }, taskId, title, itemId, metrics = null) {
  let result = null;
  if (a.result) {
    const file = path.resolve(a.result), bytes = fs.readFileSync(file);
    let data = null;
    try { if (bytes.length <= 20000) data = JSON.parse(bytes.toString("utf8")); } catch { /* not JSON: path and hash only */ }
    result = { path: path.relative(root, file).replace(/\\/g, "/"), sha256: crypto.createHash("sha256").update(bytes).digest("hex"), data };
  }
  let commit = "";
  try { commit = require(path.join(__dirname, "..", "checks", "gitread.cjs")).headFiles(root).sha; } catch { /* no commit yet */ }
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item && item.status === "queued") claim(taskRoot, item);
  // One row per task: a retried finish keeps the row its first attempt wrote.
  const earlier = rows(taskRoot).find(r => r.task === taskId && r.item === (itemId || ""));
  const row = earlier || { item: itemId || "", task: taskId, title, verdict: a.verdict, adoptIf: item?.adoptIf || "", summary: a.summary || "", result, commit, finished: new Date().toISOString(), metrics };
  if (!earlier) fs.appendFileSync(path.join(taskRoot, "results.jsonl"), JSON.stringify(row) + "\n");
  if (item) setFields(item, { status: "done", verdict: row.verdict, task: taskId });
  const page = writePage(taskRoot);
  return {
    line: "- verdict: " + row.verdict + (row.adoptIf ? " (adopt if: " + row.adoptIf + ")" : "") + (row.result ? "; result " + row.result.path + " sha256 " + row.result.sha256.slice(0, 12) : "; no results file") + "; row in task_list/results.jsonl",
    files: [path.join(taskRoot, "results.jsonl"), ...(item ? [item.path] : []), ...(page ? [page] : [])],
  };
}

/** Every task board file that differs from the last commit, the journal aside (a local log), after
 *  the known ones: a rule added to RULES.md or an item added or skipped between items is then
 *  committed with the next item (Study 3b: a dispatcher's RULES.md edit stayed uncommitted). Without
 *  a git program (Codex's sandbox), only the known files. */
function boardChanges(root, taskRoot, known) {
  const mine = known.map(p => path.resolve(p));
  const r = spawnSync("git", ["-c", "core.quotepath=off", "status", "--porcelain", "-uall", "--", path.relative(root, taskRoot) || "."], { cwd: root, encoding: "utf8", windowsHide: true });
  if (r.error || r.status !== 0) return { mine: mine.filter(p => fs.existsSync(p)), others: [] };
  const changed = r.stdout.split("\n").filter(Boolean).map(l => path.resolve(root, l.slice(3).replace(/^"|"$/g, ""))).filter(p => !/[\\/]\.journal\.log$/.test(p));
  // This session's: this attempt's files (a removed open record included once git tracks it), the
  // board page finish rewrites, RULES.md (the queue session keeps the owner's rules), and every queue
  // item this session last changed (changed_by: add, skip, rank; session: take). The rest, such as a
  // research session's waiting proposal or another session's record, is named apart (the review saw
  // finish sweep those in; Study 4 then saw lanes leave their own skips and rules uncommitted when
  // every queue file was named apart). A project's rules can still reserve the board page.
  const session = sessionId(), queueFile = p => path.dirname(p) === path.resolve(queueDir(taskRoot)) && p.endsWith(".md");
  const ours = p => p === path.resolve(taskRoot, "README.md") || p === path.resolve(rulesFile(taskRoot))
    || (queueFile(p) && fs.existsSync(p) && [field(readText(p), "changed_by"), field(readText(p), "session")].includes(session || "unknown"));
  const own = [...mine.filter(p => fs.existsSync(p) || changed.includes(p)), ...changed.filter(p => !mine.includes(p) && ours(p))];
  return { mine: own, others: changed.filter(p => !own.includes(p)) };
}

function run(cmd, a, board) {
  if (cmd === "next") return next(a, board);
  if (a._[0] === "add") return add(a, board);
  if (a._[0] === "skip") return skip(a, board);
  if (a._[0] === "rank") return rank(a, board);
  if (a._[0] === "page") return say("Wrote " + (writePage(board.taskRoot) || "nothing (the queue is empty)"));
  if (a._.length) die('usage:  task.js queue            (list the items)\n        task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--proposed]\n        task.js queue skip <id> "<why>"\n        task.js queue rank <id> <n>\n        task.js queue page');
  return list(board);
}

/** adopt: the item a task holds moves to the adopting session, so queue mode follows the task. */
function reassign(taskRoot, itemId, session) {
  const item = find(taskRoot, itemId);
  if (item) setFields(item, { session });
}

module.exports = { run, items, rows, blocker, claim, itemToTake, take, reassign, checkVerdict, recordResult, boardChanges, stateLine, inQueue, AWAY, VERDICTS };
