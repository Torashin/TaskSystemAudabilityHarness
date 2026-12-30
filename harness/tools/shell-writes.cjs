'use strict';
// Lists the files a shell command writes, so the file gates also see writes made without the edit
// tools (Codex in T3 Code writes files with PowerShell). Covers redirection, tee, sed -i, cp/mv
// destinations, the PowerShell content cmdlets and [IO.File]::Write*/Append*. A path held in a
// variable cannot be known before the command runs, so such a write is not seen. After a
// cd into one, relative paths count from the folder before it, so a cd cannot hide a write; a cd into
// the temp folder is the exception.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TOKEN = /(\d?>&\d?|&>>?|\d?>>?|<<?|\|\||&&|[|;&\n])|"((?:[^"\\`]|[\\`][\s\S])*)"|'([^']*)'|([^\s"'|;&<>]+)/g;
const SEPARATORS = new Set(['|', '||', '&&', ';', '&', '\n']);
const SWITCHES = new Set(['-force', '-nonewline', '-append', '-noclobber', '-passthru', '-whatif', '-recurse', '-confirm']);
const PATH_FLAGS = new Set(['-path', '-literalpath', '-lp', '-filepath', '-pspath']);
const NOT_FILE = /^(?:\$|&|\/dev\/|nul$)/i;
const CHANGE_FOLDER = new Set(['cd', 'chdir', 'pushd', 'set-location', 'sl', 'push-location']);
const nameOf = first => first.replace(/^.*[\\/]/, '').replace(/\.exe$/i, '').toLowerCase();
/** ~ and Git Bash's /c/ paths as this platform spells them. */
function native(file) {
  if (/^~(?=[\\/]|$)/.test(file)) return os.homedir() + file.slice(1);
  return process.platform === 'win32' ? file.replace(/^\/([a-z])(?=\/|$)/i, (_, drive) => drive.toUpperCase() + ':') : file;
}
const TEMP = /^\$(?:env:|\{)?(?:TMP|TEMP|TMPDIR)\b/i;
/** The folder after `cd args` from folder `at` ('' is the session's own, null a temp folder with no known path). */
function folderAfter(at, args, exists) {
  const named = args.map(arg => arg.replace(/^-(?:literal)?path:/i, '')).filter(arg => !/^-(?:\w|-|$)/.test(arg));
  const target = named.length > 1 && /^\/d$/i.test(named[0]) ? named[1] : named[0];
  if (target === undefined) return at;
  if (TEMP.test(target)) return null;
  const to = native(target), next = path.isAbsolute(to) || at === null ? to : path.join(at, to);
  // A computed folder, or one that is not there, says nothing about where the next write lands.
  return /[$`%]/.test(target) || !exists(next) ? at : next;
}

function commands(text) {
  // Heredoc and here-string bodies are data, not commands.
  text = text.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, ' $3')
    .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "''");
  const list = [{ words: [], targets: [] }];
  let redirect = null;
  for (const [, op, double, single, bare] of text.matchAll(TOKEN)) {
    const current = list[list.length - 1];
    if (op && SEPARATORS.has(op)) { list.push({ words: [], targets: [] }); redirect = null; }
    else if (op) redirect = op.includes('&') && !op.startsWith('&') ? null : op;
    else if (redirect) { if (!redirect.startsWith('<')) current.targets.push(double ?? single ?? bare); redirect = null; }
    else current.words.push(double ?? single ?? bare);
  }
  return list;
}

function namedOrPositional(args) {
  for (let i = 0; i < args.length; i++) {
    const arg = args[i].toLowerCase();
    if (PATH_FLAGS.has(arg)) return [args[i + 1]];
    if (!arg.startsWith('-')) return [args[i]];
    if (!SWITCHES.has(arg) && !arg.includes(':')) i++;
  }
  return [];
}

function writesOf([first = '', ...args], isFolder, cwd) {
  const name = nameOf(first);
  const plain = args.filter(arg => !arg.startsWith('-'));
  const at = args.findIndex(arg => /^(?:-c|-command|\/c)$/i.test(arg));
  if (['powershell', 'pwsh', 'bash', 'sh', 'cmd'].includes(name) && at >= 0) return shellWrites(args.slice(at + 1).join(' '), cwd);
  if (name === 'tee') return plain;
  if (name === 'sed' && args.some(arg => /^(?:-i|--in-place)/.test(arg))) return plain.slice(-1);
  if (['cp', 'mv', 'copy', 'move', 'copy-item', 'move-item', 'cpi', 'mi'].includes(name)) {
    const destination = args.findIndex(arg => /^-destination$/i.test(arg));
    const to = destination >= 0 ? args[destination + 1] : plain.length > 1 ? plain.at(-1) : undefined;
    // Into a folder, the files written are the copies there, not the folder.
    return to && isFolder(to) ? plain.filter(arg => arg !== to).map(source => path.join(to, path.basename(source))) : [to];
  }
  if (['set-content', 'add-content', 'out-file', 'sc', 'ac'].includes(name)) return namedOrPositional(args);
  if (['new-item', 'ni'].includes(name)) {
    const type = args.findIndex(arg => /^-itemtype$/i.test(arg));
    return type >= 0 && /^d/i.test(args[type + 1] || '') ? [] : namedOrPositional(args);
  }
  return [];
}

/** The files `command` writes, relative to cwd unless the command names them otherwise. */
function shellWrites(command, cwd = process.cwd()) {
  const text = Array.isArray(command) ? command.join(' ') : String(command || '');
  const files = [...text.matchAll(/\[(?:System\.)?IO\.File\]::(?:Write|Append)All\w*\(\s*["']([^"']+)["']/gi)].map(m => m[1]);
  let at = '';
  const before = [], makesFolders = /\b(?:mkdir|md|new-item|ni|clone|worktree)\b/i.test(text);
  const isDirectory = folder => {
    try { return fs.statSync(path.resolve(cwd, folder)).isDirectory(); } catch { return false; }  // a share that is offline
  };
  const place = file => { const to = native(file); return !at || path.isAbsolute(to) ? to : path.join(at, to); };
  const isFolder = file => (at !== null || path.isAbsolute(native(file))) && isDirectory(place(file));
  for (const { words, targets } of commands(text)) {
    const name = nameOf(words[0] || '');
    if (/^(?:popd|pop-location)$/.test(name)) { if (before.length) at = before.pop(); continue; }
    if (CHANGE_FOLDER.has(name)) {
      if (name.startsWith('push')) before.push(at);
      at = folderAfter(at, words.slice(1), folder => makesFolders || isDirectory(folder));
      continue;
    }
    const written = [...targets, ...writesOf(words, isFolder, path.resolve(cwd, at || ''))].filter(file => file && !NOT_FILE.test(file));
    files.push(...written.filter(file => at !== null || path.isAbsolute(native(file))).map(place));
  }
  return [...new Set(files)];
}

module.exports = { shellWrites, native };
