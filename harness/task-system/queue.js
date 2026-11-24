"use strict";
// A queue of work items, one file per item in task_list/queue/<id>.md, so a session asks for the next
// ready item instead of reading a long queue document, and parallel sessions never edit one file.
//   queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal ..] [--plan ..] [--rank n]
//   queue                    lists every item with its status and verdict (for the owner)
//   next                     prints the first ready item and the two commands that run it, or why none is ready
// begin --from <id> takes an item (lean.js); finish --verdict closes it and appends one row to
// task_list/results.jsonl, written from the results file rather than typed by the model.
// An item waits on other items until they are done, and on the owner ("owner: <reason>") until the
// owner removes that entry. Status: queued, then taken (by a task), then done.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { readText, section, frontOf, sessionId, openIn } = require("./lean-board.js");

const VERDICTS = ["adopted", "not-adopted", "measured", "inconclusive", "failed"];
const TASK = 'node "$HOME/.claude/task-system/task.js"';
const queueDir = taskRoot => path.join(taskRoot, "queue");
const field = (text, name) => (frontOf(text).match(new RegExp("^" + name + ":[ \\t]*(.*)$", "m")) || [])[1]?.trim() || "";

function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
function say(msg) { process.stdout.write(String(msg).replace(/\n?$/, "\n")); }

/** Every item, in rank order (then id), with its parsed fields. */
function items(taskRoot) {
  const dir = queueDir(taskRoot);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(".md")).map(f => {
    const text = readText(path.join(dir, f));
    const waits = field(text, "waits_on").split(",").map(s => s.trim()).filter(Boolean);
    return {
      id: field(text, "id") || f.replace(/\.md$/, ""), path: path.join(dir, f), text, title: field(text, "title"),
      status: field(text, "status") || "queued", rank: Number(field(text, "rank")) || 0, task: field(text, "task"),
      verdict: field(text, "verdict"), adoptIf: field(text, "adopt_if"),
      owner: waits.filter(w => /^owner\b/i.test(w)).map(w => w.replace(/^owner:?\s*/i, "")),
      after: waits.filter(w => !/^owner\b/i.test(w)),
    };
  }).sort((x, y) => x.rank - y.rank || x.id.localeCompare(y.id, undefined, { numeric: true }));
}
const find = (taskRoot, id) => items(taskRoot).find(i => i.id.toLowerCase() === String(id).toLowerCase());

/** Why an item cannot start yet, or "" when it is ready. */
function blocker(item, all) {
  if (item.status !== "queued") return item.status + (item.task ? " by task " + item.task : "");
  if (item.owner.length) return "waits on the owner: " + item.owner.join("; ");
  const pending = item.after.filter(id => all.find(i => i.id.toLowerCase() === id.toLowerCase())?.status !== "done");
  return pending.length ? "waits on " + pending.join(", ") : "";
}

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
  if (!title || !a.id) die('usage:  task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal "<text>"] [--plan "<text>"] [--rank <n>]');
  if (!/^[0-9A-Za-z][0-9A-Za-z._-]*$/.test(a.id)) die("--id may hold letters, digits, dots, dashes and underscores only.");
  if (find(taskRoot, a.id)) die("item " + a.id + " is already in the queue. Nothing was changed.");
  const all = items(taskRoot);
  const rank = a.rank || String(all.length ? Math.max(...all.map(i => i.rank)) + 1 : 1);
  const front = ["id: " + a.id, "title: " + title, "status: queued", "rank: " + rank, "waits_on: " + (a["waits-on"] || ""), "adopt_if: " + (a["adopt-if"] || "")];
  fs.mkdirSync(queueDir(taskRoot), { recursive: true });
  fs.writeFileSync(path.join(queueDir(taskRoot), a.id + ".md"), "---\n" + front.join("\n") + "\n---\n# " + title + "\n\n## Goal\n\n" + (a.goal || title) + "\n\n## Plan\n\n" + (a.plan || "1. " + title) + "\n", { flag: "wx" });
  say("Queued " + a.id + " at rank " + rank + ": " + title);
}

function list({ taskRoot }) {
  const all = items(taskRoot);
  if (!all.length) return say("The queue is empty (no files in " + path.relative(process.cwd(), queueDir(taskRoot)).replace(/\\/g, "/") + "/).");
  for (const i of all) say([i.id, i.status, i.verdict || blocker(i, all) || "ready", i.title].join("  |  "));
}

function next({ taskRoot }) {
  const held = openIn(taskRoot, sessionId());
  if (held) return say("Task " + held.id + " is still open in this session. Finish it before taking the next item:\n  " + TASK + ' finish --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + "> --result <results file> --left \"<what is left, or none>\"");
  const all = items(taskRoot);
  const item = all.find(i => !blocker(i, all));
  const state = i => (i.status !== "queued" ? i.status : blocker(i, all) ? "waiting" : "ready");
  const summary = "Queue: " + ["ready", "taken", "waiting", "done"].map(k => all.filter(i => state(i) === k).length + " " + k).join(", ") + ".";
  if (!item) {
    say("No item is ready. Stop here unless the user said otherwise.");
    for (const i of all.filter(i => i.status !== "done")) say("  " + i.id + ": " + blocker(i, all));
    return say(summary);
  }
  say("Next: " + item.id + " " + item.title + (item.adoptIf ? "\nAdopt if: " + item.adoptIf : "") + "\n\nGoal: " + section(item.text, "Goal") + "\n\nPlan:\n" + section(item.text, "Plan"));
  say("\nStart it with:\n  " + TASK + " begin --from " + item.id + " --files <the files you will change>");
  say("When it is done (failed and inconclusive are allowed results; never write numbers you did not measure):\n  " + TASK + ' finish --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + '> --result <results file it wrote> --left "<what is left, or none>"');
  say("Then run task.js next again.\n" + summary);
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
const take = (item, taskId) => setFields(item, { status: "taken", task: taskId, session: sessionId() });

/** finish: refuses a missing or unknown verdict for a queue item, or a results file that is not there. */
function checkVerdict(a, record) {
  const itemId = field(record, "item");
  if (!itemId && !a.verdict) return null;
  if (!VERDICTS.includes(a.verdict)) die("finish needs --verdict " + VERDICTS.join(", ") + (itemId ? " for queue item " + itemId : "") + ". failed and inconclusive are allowed; never write numbers you did not measure.");
  if (a.result && !fs.existsSync(path.resolve(a.result))) die("--result " + a.result + " does not exist. Point it at the file the run wrote, or leave it out for a failed run.");
  return itemId;
}

/** finish: one results row, built from the results file itself, and the item marked done. Returns the
 *  record's line and the board files finish changed, which the session commits with its work (Haiku
 *  runs left them uncommitted in 3 of 6 runs when finish did not name them). */
function recordResult(a, { root, taskRoot }, taskId, title, itemId) {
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
  const row = { item: itemId || "", task: taskId, title, verdict: a.verdict, adoptIf: item?.adoptIf || "", result, commit, finished: new Date().toISOString() };
  fs.appendFileSync(path.join(taskRoot, "results.jsonl"), JSON.stringify(row) + "\n");
  if (item) setFields(item, { status: "done", verdict: a.verdict });
  return {
    line: "- verdict: " + a.verdict + (row.adoptIf ? " (adopt if: " + row.adoptIf + ")" : "") + (result ? "; result " + result.path + " sha256 " + result.sha256.slice(0, 12) : "; no results file") + "; row in task_list/results.jsonl",
    files: [path.join(taskRoot, "results.jsonl"), ...(item ? [item.path] : [])],
  };
}

function run(cmd, a, board) {
  if (cmd === "next") return next(board);
  if (a._[0] === "add") return add(a, board);
  if (a._.length) die('usage:  task.js queue            (list the items)\n        task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"]');
  return list(board);
}

module.exports = { run, items, itemToTake, take, checkVerdict, recordResult, VERDICTS };
