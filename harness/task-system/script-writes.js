"use strict";
// Code files written from inside a script (a Python heredoc, node -e, a helper script). The write gate
// judges a command before it runs and cannot know what a script will write, so in live runs a feature
// over three files went in with no record (FINDINGS.md, 22 December 2026).
//   watch()    before such a command: saves the code files that differ from the last commit.
//   settle()   at the session's next hook event: finds the code files the command changed.
//   unlisted() the ones no task has covered, for the note at the next step and the reminder at Stop.
//   claim()    for begin and files add: hands over the text from before the edits, so the record counts them.
// Nothing is refused before it runs: sending a long script twice costs more than a late record.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { isCode } = require("./file-size.js");
const { gitDir, headFiles } = require("../checks/gitread.cjs");
const { globMatch, filesOf, openTasks, openIn, boardOf, claimedElsewhere } = require("./lean-board.js");

const INTERPRETER = /(?:^|[\s;&|("'\\/])(?:python[\d.]*|py|node|deno|bun|ruby|perl|php|rscript|bash|sh|pwsh|powershell)(?:\.exe)?["']?\s/i;
// Writes whose path is only known when the command runs, and patches.
const HIDDEN = /(?:\b(?:set-content|add-content|out-file|copy-item|move-item|tee|cp|mv)\b|\bsed\s+(?:-\w+\s+)*-i|\]::write|>)[^\n]*[$`*]|\bgit\s+(?:\S+\s+)*apply\b|\bpatch\s+-/i;
const TASK_CLI = /node(?:\.exe)?\s+"?[^\s"]*[\\/]task\.js"?/gi;
const ROOTS = 3;

const normalised = buffer => buffer.toString("utf8").replace(/\r\n/g, "\n");
const read = file => { try { return normalised(fs.readFileSync(file)); } catch { return null; } };
const rootsFile = session => path.join(__dirname, "..", "state", "script-watch", createHash("sha256").update(session).digest("hex") + ".json");
const sessionFile = (root, session, ending) => path.join(gitDir(root), "harness-session-files", session.replace(/[^\w.-]/g, "_") + ending);
function load(file, otherwise) { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return otherwise; } }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); }

function repositoryOf(file) {
  for (let dir = file; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, ".git"))) return dir;
    if (path.dirname(dir) === dir) return null;
  }
}

/** The repositories a command may write in: the session's folder and every existing full path it names. */
function repositories(command, cwd) {
  const given = Object.fromEntries([...command.matchAll(/(?:^|[\s;&])([A-Za-z_]\w*)=("[^"]*"|'[^']*'|[^\s;&]+)/g)].map(m => [m[1], m[2].replace(/^["']|["']$/g, "")]));
  const text = command.replace(TASK_CLI, " ").replace(/\$\{?([A-Za-z_]\w*)\}?/g, (all, name) => given[name] ?? process.env[name] ?? all);
  const roots = new Set([repositoryOf(path.resolve(cwd))]);
  for (let word of text.split(/[\s"'`;&|<>()=,]+/)) {
    word = word.replace(/^~(?=[\\/]|$)/, () => os.homedir());
    if (process.platform === "win32") word = word.replace(/^\/([a-z])(?=\/)/i, "$1:");
    // A share that is offline can hold the hook up, so only local paths are looked at.
    if (path.isAbsolute(word) && !/^[\\/]{2}/.test(word) && !/^[\\/]$/.test(word) && fs.existsSync(word)) roots.add(repositoryOf(path.resolve(word)));
  }
  roots.delete(null);
  return [...roots].slice(0, ROOTS);
}

/** Code files that differ from the last commit, or null where git cannot be asked. */
function changedCode(root) {
  const r = spawnSync("git", ["status", "--porcelain=v1", "-z", "-uall", "--no-renames"], { cwd: root, encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout.split("\0").filter(Boolean).map(entry => entry.slice(3)).filter(isCode) : null;
}

/** The last commit's id and files. A repository with no commit yet has neither. */
function lastCommit(root) { try { return headFiles(root); } catch { return { sha: null, files: new Map() }; } }
const mayWrite = command => { const text = command.replace(TASK_CLI, " "); return INTERPRETER.test(text) || HIDDEN.test(text); };

function watch(session, command, cwd) {
  if (!session || !mayWrite(command)) return;
  const roots = {};
  for (const root of repositories(command, cwd)) {
    const names = changedCode(root);
    if (names) roots[root] = { commit: lastCommit(root).sha, before: Object.fromEntries(names.map(name => [name, read(path.join(root, name))])) };
  }
  if (Object.keys(roots).length) save(rootsFile(session), roots);
}

/** The files the watched command changed, as { root, name }. Their earlier text is kept until a task claims them. */
function settle(session) {
  const watched = session && load(rootsFile(session), null);
  if (!watched) return [];
  fs.rmSync(rootsFile(session), { force: true });
  const found = [];
  for (const [root, { commit, before }] of Object.entries(watched)) {
    const now = changedCode(root) || [];
    let head;
    const earlier = name => {
      if (name in before) return before[name];
      head = head || (commit ? headFiles(root, commit) : { files: new Map() });
      return head.files.has(name) ? head.read(name).replace(/\r\n/g, "\n") : null;
    };
    const changed = [...new Set([...now, ...Object.keys(before)])].map(name => ({ name, was: earlier(name), text: read(path.join(root, name)) }))
      .filter(f => f.text !== null && f.text !== f.was);
    if (!changed.length) continue;
    const board = boardOf(root), mine = board ? openIn(board, session).flatMap(t => filesOf(t.text)) : [];
    const others = board ? openTasks(board).flatMap(t => filesOf(t.text)) : [];
    const elsewhere = claimedElsewhere(others, mine);
    const own = changed.filter(f => !elsewhere(f.name) || mine.some(g => globMatch(g, f.name)));
    if (!own.length) continue;
    // The write gate counts a session's code files from this list.
    const list = sessionFile(root, session, ".txt"), seen = (read(list) || "").split("\n").filter(Boolean);
    fs.mkdirSync(path.dirname(list), { recursive: true });
    fs.writeFileSync(list, [...new Set([...seen, ...own.map(f => f.name)])].join("\n") + "\n");
    const file = sessionFile(root, session, ".scripts.json"), kept = load(file, {});
    for (const f of own) if (!(f.name in kept) && !mine.some(g => globMatch(g, f.name))) kept[f.name] = f.was;
    save(file, kept);
    found.push(...own.map(f => ({ root, name: f.name })));
  }
  return found;
}

/** Script-written files in `root` that need a record: from the session's second code file on, as for any write. */
function unlisted(root, session) {
  if (!root || !session) return [];
  const kept = load(sessionFile(root, session, ".scripts.json"), {});
  const names = Object.keys(kept).filter(name => { const text = read(path.join(root, name)); return text !== null && text !== kept[name]; });
  const seen = (read(sessionFile(root, session, ".txt")) || "").split("\n").filter(Boolean);
  return new Set([...seen, ...names]).size > 1 ? names : [];
}

/** What to do about them, or "". */
function advice(root, session, cli) {
  const names = unlisted(root, session);
  if (!names.length) return "";
  const board = boardOf(root), open = board ? openIn(board, session) : [];
  const list = names.slice(0, 8).join(","), more = names.length > 8 ? " and " + (names.length - 8) + " more" : "";
  return "A script changed code files that no open task lists: " + list + more + ". " + (open.length
    ? "Add them: " + cli + " files add " + list + (open.length > 1 ? " --task <id>" : "")
    : "Start the record now, and it will count these edits: " + cli + ' begin "<title>" --files ' + list + ' --goal "<one line>" --plan "<steps>"')
    + (root === repositoryOf(process.cwd()) ? "" : " (run it in " + root.replace(/\\/g, "/") + ")");
}

/** { path: text before the edits, or null } for the files a task now lists; they are no longer unlisted. */
function claim(root, session, files) {
  if (!session || !repositoryOf(root)) return {};
  const file = sessionFile(root, session, ".scripts.json"), kept = load(file, {});
  const taken = Object.fromEntries(Object.entries(kept).filter(([name]) => files.some(glob => globMatch(glob, name))));
  if (Object.keys(taken).length) save(file, Object.fromEntries(Object.entries(kept).filter(([name]) => !(name in taken))));
  return taken;
}

module.exports = { mayWrite, repositories, repositoryOf, watch, settle, advice, claim };
