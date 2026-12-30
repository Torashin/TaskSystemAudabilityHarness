"use strict";
// Documents a task lists: Office and PDF files, and any listed file outside the Git repository (all
// listed files where there is none). checks/run.cjs reads the repository's own text, so a Word report
// or a file on a shared drive had no line in the record and no check. `begin` and `files add` keep a
// copy of each document; `finish` compares, says what changed and names damage a script can see.
const fs = require("fs");
const path = require("path");
const { gitDir } = require("../checks/gitread.cjs");
const { OFFICE, readOffice, compareOffice } = require("../checks/office.cjs");
const { isCode } = require("./file-size.js");
const { native } = require("../tools/shell-writes.cjs");

const PDF = /\.pdf$/i, TEXT = /\.(md|txt|rst)$/i;
const FOLDER_LIMIT = 2000, WALK_LIMIT = 50000;  // documents taken from one listed pattern, and files looked at for it
const COPY_LIMIT = 40, COPY_BYTES = 100 * 1024 * 1024;
const NUMBERS_SHOWN = 12;

const hasGit = root => fs.existsSync(path.join(root, ".git"));
const slash = p => p.replace(/\\/g, "/");
/** A file's stat, undefined when it is absent, { error } when it cannot be read: a share offline must not leave a task open. */
function statOf(p) { try { return fs.statSync(p, { throwIfNoEntry: false }); } catch (e) { return { error: e.code, isDirectory: () => false }; } }
/** Where copies go, then where an earlier begin may have put them: a project can gain its Git repository mid-task. */
function storesOf(root, taskRoot, id) {
  const plain = path.join(taskRoot, ".baselines", id + "-documents");
  return hasGit(root) ? [path.join(gitDir(root), "harness-task-baselines", id + "-documents"), plain] : [plain];
}
function storeOf(root, taskRoot, id) {
  const stores = storesOf(root, taskRoot, id);
  return stores.find(s => fs.existsSync(path.join(s, "index.json"))) || stores[0];
}
/** Whether a files: entry names something outside the Git repository. */
function outsideRepository(root, entry) {
  const rel = path.relative(root, path.resolve(root, native(entry)));
  return path.isAbsolute(rel) || /^\.\.(?:[\\/]|$)/.test(rel);
}

function filesUnder(dir, wanted, seen = { found: [], looked: 0 }) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return seen; }
  for (const e of entries) {
    if (seen.found.length >= FOLDER_LIMIT || seen.looked >= WALK_LIMIT) { seen.cut = true; break; }
    if (e.name.startsWith(".") || e.name.startsWith("~$") || ["node_modules", "task_list"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) filesUnder(full, wanted, seen);
    else { seen.looked++; if (wanted(full)) seen.found.push(full); }
  }
  return seen;
}

/** The documents a task's files: entries name, as absolute paths, and the entries too large to read whole.
 *  A path that does not exist yet stays in the list. */
function documentsIn(root, listed) {
  const found = new Set(), cut = [], git = hasGit(root);
  const { globMatch } = require("./lean-board.js");
  for (const entry of listed) {
    const full = path.resolve(root, native(entry)), outside = !git || outsideRepository(root, entry);
    const wanted = file => outside || OFFICE.test(file) || PDF.test(file);
    const star = full.search(/[*?]/);
    if (star < 0 && !statOf(full)?.isDirectory()) { if (wanted(full)) found.add(full); continue; }
    const walked = star < 0 ? filesUnder(full, wanted)
      : filesUnder(path.dirname(full.slice(0, star) + "x"), f => wanted(f) && globMatch(slash(full), slash(f)));
    walked.found.forEach(f => found.add(f));
    if (walked.cut) cut.push(entry);
  }
  return { files: [...found], cut };
}

function load(store) {
  try { return JSON.parse(fs.readFileSync(path.join(store, "index.json"), "utf8")); }
  catch { return {}; }  // none, or half-written: the documents then read as new
}

/** Saves each listed document as it is now, unless an earlier call did. Returns lines for the user. */
function capture({ root, taskRoot }, id, listed) {
  const { files: documents, cut } = documentsIn(root, listed);
  const notes = cut.map(entry => "Only part of " + entry + " is compared: it holds too many files. List the documents you will change.");
  if (!documents.length) return notes;
  const store = storeOf(root, taskRoot, id), index = load(store);
  let copies = Math.max(0, ...Object.values(index).map(e => parseInt(e?.copy, 10) || 0)), over = 0;
  fs.mkdirSync(store, { recursive: true });
  // Copies of private documents must not be committed if this folder becomes a Git repository.
  if (!hasGit(root)) fs.writeFileSync(path.join(path.dirname(store), ".gitignore"), "*\n");
  for (const file of documents) {
    if (file in index) continue;
    const stat = statOf(file);
    index[file] = stat ? { size: stat.size, time: stat.mtimeMs } : null;
    if (stat?.error) notes.push("Could not read " + slash(file) + " (" + stat.error + "), so finish cannot compare it.");
    if (!stat || stat.error || !(OFFICE.test(file) || TEXT.test(file))) continue;
    if (stat.size > COPY_BYTES || copies >= COPY_LIMIT) { over++; continue; }
    const copy = ++copies + path.extname(file);
    try { fs.copyFileSync(file, path.join(store, copy)); index[file].copy = copy; }
    catch (e) { notes.push("Could not copy " + slash(file) + " (" + e.code + "), so finish cannot compare its text."); }
  }
  if (over) notes.push(over + " document" + (over === 1 ? " is" : "s are") + " too large or past the limit of " + COPY_LIMIT + " copies, so finish can say that " + (over === 1 ? "it" : "they") + " changed but not what changed. List fewer documents to compare them.");
  fs.writeFileSync(path.join(store, "index.json"), JSON.stringify(index));
  const kept = Object.values(index).filter(e => e?.copy).length;
  if (kept) notes.push("Copies of " + kept + " document" + (kept === 1 ? "" : "s") + " as they are now, kept until finish: " + slash(store));
  return notes;
}

const readDocument = (buffer, file) => OFFICE.test(file) ? readOffice(buffer, file)
  : { paragraphs: buffer.toString("utf8").split(/\r?\n/).map(l => l.trim()).filter(Boolean), words: 0, tracked: { count: 0, authors: {} }, comments: 0, brokenRefs: 0, lists: 0, splitBold: 0 };

/** Word writes ~$ plus the name without its first two letters; Excel, PowerPoint and short names keep the whole name. */
const openInOffice = file => ["~$" + path.basename(file).slice(2), "~$" + path.basename(file)].some(name => fs.existsSync(path.join(path.dirname(file), name)));

/** One changed document: its Files line, its Checked lines, its added text and what looks damaged. */
function describe(file, was, store, name) {
  const stat = statOf(file);
  if (!stat) return { file: "- " + name + " (deleted)", lines: [], added: "", damage: [] };
  if (stat.error) return { file: "- " + name + " (not compared: " + stat.error + ")", lines: [], added: "", damage: [] };
  const readable = OFFICE.test(file) || TEXT.test(file);
  const kind = was ? "changed" : "new";
  if (!readable) return { file: "- " + name + " (" + kind + ")", lines: [], added: "", damage: [] };
  let now, before = null;
  try { now = readDocument(fs.readFileSync(file), file); }
  catch (e) { return { file: "- " + name + " (" + kind + ")", lines: ["- " + name + ": could not be read (" + e.message + ")"], added: "", damage: [name + " cannot be read: " + e.message] }; }
  try { if (was?.copy) before = readDocument(fs.readFileSync(path.join(store, was.copy)), file); } catch { /* unreadable at begin, so judged as new */ }
  const unknown = was && !was.copy;  // there at begin, but no copy was kept
  const diff = compareOffice(before, now), facts = [], damage = [];
  const authors = Object.entries(now.tracked.authors).map(([who, n]) => who + " " + n).join(", ");
  if (now.tracked.count) facts.push("tracked changes " + now.tracked.count + " (" + authors + ")");
  if (now.comments) facts.push("comments " + now.comments);
  if (now.brokenRefs) facts.push("broken references " + now.brokenRefs);
  if (before && before.lists !== now.lists) facts.push("numbered or bulleted lists " + before.lists + " -> " + now.lists);
  if (now.splitBold > (before?.splitBold || 0)) facts.push("bold starting or ending mid-word " + (before?.splitBold || 0) + " -> " + now.splitBold);
  if (openInOffice(file)) facts.push("open in Office, so unsaved edits there are not seen");
  if (!unknown && now.brokenRefs > (before?.brokenRefs || 0)) damage.push(name + " has " + now.brokenRefs + " broken references (" + (before?.brokenRefs || 0) + " at begin)");
  if (before && before.lists - now.lists >= 3 && now.lists <= before.lists * 2 / 3) damage.push(name + " went from " + before.lists + " separate lists to " + now.lists + ", so numbering may have merged");
  const numbers = /\.xls/i.test(file) ? [] : diff.newNumbers;  // a recalculated sheet is all new numbers
  return {
    file: unknown ? "- " + name + " (changed; text not compared, because begin kept no copy)" : "- " + name + " (" + kind + ", +" + diff.added.length + " -" + diff.removed + (/\.xls/i.test(file) ? " cells" : " paragraphs") + ")",
    lines: [
      ...(facts.length ? ["- " + name + ": " + facts.join("; ")] : []),
      // The slip that cost the most trust: figures typed into a report by hand (22 December 2026).
      ...(before && numbers.length ? ["- numbers new to " + name + ", each needs a source: " + numbers.length + " (" + numbers.slice(0, NUMBERS_SHOWN).join(", ") + (numbers.length > NUMBERS_SHOWN ? ", ..." : "") + ")"] : []),
    ],
    added: unknown || /\.xls/i.test(file) ? "" : diff.added.join("\n\n"), damage,
  };
}

/** What finish records about the task's documents, or null when it lists none that changed or need a word. */
function report({ root, taskRoot }, id, listed) {
  const store = storeOf(root, taskRoot, id), index = load(store);
  const documents = [...new Set([...Object.keys(index), ...documentsIn(root, listed).files])];
  const changed = documents.filter(file => {
    const was = index[file], stat = statOf(file);
    if (!was || !stat) return Boolean(was) !== Boolean(stat);
    if (stat.error) return true;
    if (was.size === stat.size && was.time === stat.mtimeMs) return false;
    if (!was.copy || was.size !== stat.size) return true;
    try { return !fs.readFileSync(file).equals(fs.readFileSync(path.join(store, was.copy))); } catch { return true; }
  }).sort();
  if (!changed.length) return null;
  const nameOf = file => { const rel = slash(path.relative(root, file)); return path.isAbsolute(rel) || rel.startsWith("../../") ? slash(file) : rel; };
  const parts = changed.map(file => describe(file, index[file], store, nameOf(file)));
  // A PDF made before the last edit shows readers the old text.
  const stale = changed.filter(file => OFFICE.test(file) && statOf(file)).map(file => [file, file.replace(/\.\w+$/, ".pdf")])
    .filter(([file, pdf]) => statOf(pdf)?.mtimeMs < statOf(file).mtimeMs).map(([file, pdf]) => nameOf(pdf) + " is older than " + path.basename(file));
  return {
    paths: new Set(changed.map(nameOf)), code: changed.some(isCode),
    files: parts.map(p => p.file), added: parts.map(p => p.added).filter(Boolean).join("\n\n"),
    lines: [...parts.flatMap(p => p.lines), ...(stale.length ? ["- out-of-date PDF: " + stale.join("; ")] : [])],
    damage: [...parts.flatMap(p => p.damage), ...stale],
  };
}

const drop = ({ root, taskRoot }, id) => storesOf(root, taskRoot, id).forEach(store => fs.rmSync(store, { recursive: true, force: true }));

/** The project README's "## Decisions" section, newest last: the last 12 that still stand. */
function settledDecisions(root) {
  let text = "";
  try { text = fs.readFileSync(path.join(root, "README.md"), "utf8").replace(/\r\n/g, "\n"); }
  catch (e) { if (e.code !== "ENOENT") throw e; }
  const body = text.match(/^##+ (?:Settled )?Decisions[ \t]*\n([\s\S]*?)(?=^#{1,2} |(?![\s\S]))/im)?.[1] || "";
  const lines = body.split("\n").filter(l => /^\s*[-*|\d]/.test(l) && !/^\s*\|[\s:|-]+$/.test(l) && !/\bReplaced:/.test(l));
  return lines.slice(-12).map(l => l.trim().slice(0, 300));
}

module.exports = { capture, report, drop, outsideRepository, settledDecisions };
