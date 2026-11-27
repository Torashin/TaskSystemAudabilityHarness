"use strict";
// What a long-running worker is told about the queue, and when (PLAN.md of the study repository,
// 27 November 2026). Only a reader gets board text: a session in queue/LANE or holding an item record.
// - recovery(): at session start, resume, compaction, takeover and a reader's first tool call, the
//   current state in at most 1,024 UTF-8 bytes. Hold, runners and the next allowed action come first,
//   then the goal, latest steer and last result, then where the detail is.
// - changes(): at a tool or turn boundary, only the owner facts (goal, steers, directions, holds,
//   cancellations, skips, proposals, rules) this reader has not been given. An unchanged board adds 0 bytes.
// What a reader was given lives in .ids/session-owner-<digest>.json and is saved by commit(), which the
// hook calls only after its note is written, so an interrupted delivery is given again.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { readText, section, field, openIn } = require("./lean-board.js");
const { goalText, PARTS } = require("./queue-check.js");
const { lanes, laneId } = require("./queue-claim.js");
const { readHold } = require("./queue-hold.js");
const queue = require("./queue.js");

// The paired endurance trials turn off automatic delivery while keeping the same queue commands.
const enabled = process.env.HARNESS_BOARD_CONTEXT !== "off";
const LIMIT = 1024, LINE = 280;
const bytes = s => Buffer.byteLength(s, "utf8");
const boardName = taskRoot => (/[\\/]docs[\\/]tasks$/.test(taskRoot) ? "docs/tasks" : "task_list");
const cursorFile = (taskRoot, session) => path.join(taskRoot, ".ids", "session-owner-" + crypto.createHash("sha256").update(session).digest("hex").slice(0, 32) + ".json");
const live = all => all.some(i => ["queued", "taken", "proposed"].includes(i.status));
function cut(text, limit) {
  if (bytes(text) <= limit) return text;
  let n = limit;
  while (bytes(text.slice(0, n) + " ...") > limit) n--;
  return text.slice(0, n) + " ...";
}
function readCursor(taskRoot, session) {
  try { return JSON.parse(fs.readFileSync(cursorFile(taskRoot, session), "utf8")); }
  catch (e) { if (e.code === "ENOENT") return null; throw e; }
}
function saveCursor(taskRoot, session, cursor) {
  const file = cursorFile(taskRoot, session), tmp = file + "." + process.pid + ".tmp";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(cursor) + "\n");
  fs.renameSync(tmp, file);
}

/** The facts only the owner (or a session speaking for the owner) changes, each a list of lines. */
function facts(taskRoot) {
  const all = queue.items(taskRoot), g = goalText(taskRoot), rules = path.join(taskRoot, "queue", "RULES.md");
  const flat = s => cut(s.replace(/\s+/g, " ").trim(), LINE);
  const hold = readHold(taskRoot);
  return {
    Hold: hold ? [flat(hold)] : [],
    Goal: PARTS.map(p => [p, section(g, p)]).filter(([, v]) => v).map(([p, v]) => flat(p + ": " + v)),
    "Owner steer": section(g, "Owner steers").split("\n").filter(l => /^- /.test(l) && !/^- none yet/i.test(l)).map(flat),
    Direction: queue.itemDirections(all).map(flat),
    "Waiting on you": all.filter(i => i.status === "queued" && i.owner.length).map(i => flat(i.id + " " + i.title + ": " + i.owner.join("; "))),
    Cancelled: all.filter(i => i.status === "taken" && field(i.text, "cancelled")).map(i => flat(i.id + ": " + field(i.text, "cancelled"))),
    Skipped: all.filter(i => i.status === "skipped").map(i => flat(i.id + ": " + field(i.text, "skipped_because"))),
    Proposed: all.filter(i => i.status === "proposed").map(i => flat(i.id + " " + i.title)),
    Rule: fs.existsSync(rules) ? readText(rules).split("\n").map(l => l.trim()).filter(Boolean).map(flat) : [],
  };
}
const holdsItem = (taskRoot, session) => openIn(taskRoot, session).filter(t => field(t.text, "item"));
const isReader = (taskRoot, session) => Boolean(session) && (lanes(taskRoot).includes(laneId(session)) || holdsItem(taskRoot, session).length > 0);

/** The current state for a reader starting or resuming, or "" when no item remains. */
function recovery(taskRoot, session) {
  const all = queue.items(taskRoot);
  const pause = readHold(taskRoot);
  if (!live(all) && !pause) return "";
  const b = boardName(taskRoot), me = laneId(session), runners = lanes(taskRoot), mine = holdsItem(taskRoot, session);
  const running = all.filter(i => i.status === "taken"), ready = all.filter(i => !queue.blocker(i, all));
  const left = all.filter(i => ["queued", "taken"].includes(i.status) && queue.blocker(i, all));
  const hold = [pause, ...all.filter(i => i.status === "queued" && i.owner.length).map(i => i.id + " waits on you (" + i.owner.join("; ") + ")"),
    ...running.filter(i => field(i.text, "cancelled")).map(i => i.id + " cancelled by the owner"),
    ...(all.some(i => i.status === "proposed") ? ["proposals not yet accepted: " + all.filter(i => i.status === "proposed").map(i => i.id).join(", ")] : [])].filter(Boolean);
  const next = mine.length ? "finish task " + mine.map(t => t.id + " (item " + field(t.text, "item") + ")").join(", ")
    : pause ? "wait for the owner to release the queue"
    : !runners.includes(me) ? "none: this session does not run the queue (task.js queue lane only if the owner says it does)"
      : ready.length ? "task.js next, then begin --from " + ready[0].id
        : "wait (" + (left.map(i => i.id + ": " + queue.blocker(i, all)).slice(0, 2).join("; ") || "the queue is finished") + ")";
  const g = goalText(taskRoot), steers = facts(taskRoot)["Owner steer"], last = queue.rows(taskRoot).filter(r => r.item).pop();
  const lines = [
    "Queue state. Hold: " + (hold.join("; ") || "none") + ".",
    "Runners: " + (runners.map(l => l + (l === me ? " (you)" : "")).join(", ") || "none") + ". Running: "
      + (running.map(i => i.id + " in task " + i.task + (field(i.text, "session") === session ? " (you)" : "")).join(", ") || "none") + ".",
    "Next allowed action: " + next + ".",
    PARTS.slice(0, 2).map(p => p + ": " + section(g, p).replace(/\s+/g, " ")).join(" "),
    steers.length ? "Latest of " + steers.length + " owner steers: " + steers.at(-1).slice(2) : "",
    last ? "Last result: " + last.item + " " + last.verdict + (last.result?.path ? " (" + last.result.path + ")" : "") + "." : "",
  ].filter(Boolean).map(l => cut(l, LINE));
  const detail = "Detail: " + [...mine.map(t => b + "/queue/" + field(t.text, "item") + ".md"), b + "/SESSION.md", b + "/queue/GOAL.md",
    ...(fs.existsSync(path.join(taskRoot, "queue", "RULES.md")) ? [b + "/queue/RULES.md (standing rules)"] : [])].join(", ") + ".";
  while (bytes([...lines, detail].join("\n")) > LIMIT && lines.length > 3) lines.pop();
  return [...lines, detail].join("\n");
}

/** The whole state for a reader whose context starts empty, and commit() to record every fact as given. */
function attach(taskRoot, session) {
  const now = facts(taskRoot);
  return { text: recovery(taskRoot, session), commit: () => saveCursor(taskRoot, session, { facts: now }) };
}

/** What this reader should be told now, and commit() to record it as given. text is "" for a session
 *  that is not a reader, or when nothing it has not seen changed. */
function changes(taskRoot, session) {
  const none = { text: "", commit() {} };
  if (!isReader(taskRoot, session)) return none;
  const cursor = readCursor(taskRoot, session);
  let now;
  try { now = facts(taskRoot); } catch (e) {
    const text = "The queue board could not be read (" + e.message + "). Make no new claim (begin --from) until task.js queue status works.";
    return cursor?.error === text ? none : { text, commit: () => saveCursor(taskRoot, session, { ...cursor, error: text }) };
  }
  if (!cursor?.facts) return attach(taskRoot, session);
  const commit = () => saveCursor(taskRoot, session, { facts: now });
  const lines = [];
  for (const [key, list] of Object.entries(now)) {
    const had = cursor.facts[key] || [];
    for (const line of list.filter(l => !had.includes(l))) lines.push(key + ": " + line);
    for (const line of had.filter(l => !list.includes(l))) lines.push(key + " no longer: " + line);
  }
  if (!lines.length) return cursor.error ? { text: "", commit } : none;
  const more = " (more in " + boardName(taskRoot) + "/SESSION.md)";
  let text = "Owner changes since this session last read the board:\n" + lines.join("\n");
  if (bytes(text) > LIMIT) text = cut(text, LIMIT - bytes(more)) + more;
  return { text, commit };
}

/** After this session's own command: what it changed counts as given; other changes stay to be told. */
function own(taskRoot, session, before) {
  const cursor = session && before && readCursor(taskRoot, session);
  if (!cursor?.facts) return;
  const after = facts(taskRoot), next = {};
  for (const key of Object.keys(after)) {
    const added = after[key].filter(l => !(before[key] || []).includes(l)), removed = (before[key] || []).filter(l => !after[key].includes(l));
    next[key] = [...new Set([...(cursor.facts[key] || []), ...added])].filter(l => !removed.includes(l));
  }
  saveCursor(taskRoot, session, { facts: next });
}

module.exports = { enabled, facts, recovery, attach, changes, own, isReader, LIMIT };
