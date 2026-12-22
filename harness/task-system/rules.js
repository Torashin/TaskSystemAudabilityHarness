"use strict";
// Rules a session needs only for some work live in core/rules/ and arrive with a step it takes anyway:
// begin prints them and the write hook adds the code part at a first code edit. An extra command
// to fetch them would cost more than loading them always (FINDINGS.md, the cost comes from extra steps).
// Each part is given once per session and again after compaction, which can summarise it away.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { isCode } = require("./file-size.js");
const { CLI } = require("./job-brief.js");
const { OFFICE } = require("../checks/office.cjs");

const HARNESS = path.resolve(__dirname, "..");
const KINDS = ["records", "code", "documents"];
const isDocument = file => OFFICE.test(file) || /\.pdf$/i.test(file);

function text(kind) {
  return fs.readFileSync(path.join(HARNESS, "core", "rules", kind + ".md"), "utf8").replace(/\r\n/g, "\n").trim()
    .replaceAll('node "$HOME/.claude/task-system/task.js"', () => CLI);
}

/** A task that lists no code is document, analysis or setup work. A folder glob may hold either. */
function kindsFor(files) {
  const open = files.some(f => /[*?]/.test(f) && !path.extname(f));
  const code = open || files.some(isCode);
  return ["records", ...(code ? ["code"] : []), ...(!code || open || files.some(isDocument) ? ["documents"] : [])];
}

// A sub-agent has its own context, so it has its own list.
const shownFile = (session, agent) => path.join(HARNESS, "state", "rules-shown", createHash("sha256").update(session + "\0" + (agent || "")).digest("hex"));
function shown(session, agent) {
  try { return fs.readFileSync(shownFile(session, agent), "utf8").split("\n").filter(k => KINDS.includes(k)); } catch { return []; }
}
function forget(session) { fs.rmSync(shownFile(session), { force: true }); }

/** The parts of `kinds` this session has not been given, as one text ("" when it has them all). */
function take(session, kinds, agent) {
  const had = session ? shown(session, agent) : [], fresh = kinds.filter(k => !had.includes(k));
  if (!fresh.length) return "";
  const out = fresh.map(text).join("\n\n");
  // A sandbox may refuse the note. The session is then given the rules again, never none.
  if (session) try {
    fs.mkdirSync(path.dirname(shownFile(session, agent)), { recursive: true });
    fs.writeFileSync(shownFile(session, agent), [...had, ...fresh].join("\n"));
  } catch { /* given again next time */ }
  return out;
}

module.exports = { KINDS, text, kindsFor, take, shown, forget };
