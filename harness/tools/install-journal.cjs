'use strict';
// A journal beside the install record. Each step is written down before it is taken, so an install that
// fails or is cut off can be undone, whether it was the first one or a later one. The new record names the
// journal's id: once that record is in place the install counts as finished.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { removeLink } = require('./skill-catalogs.cjs');

const journalOf = installationFile => installationFile + '.unfinished';
const present = file => fs.lstatSync(file, { throwIfNoEntry: false });

/** Write a whole file or nothing: a cut-off write leaves the old one. */
function writeAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const next = file + '.new';
  fs.writeFileSync(next, value);
  fs.renameSync(next, file);
}
function readRecord(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) {
    throw new Error('The install record ' + file + ' cannot be read (' + error.message + '). Nothing was changed. The backups are in .agents/harness-backups in the home it was for.');
  }
}

function read(installationFile) {
  const file = journalOf(installationFile);
  if (!fs.existsSync(file)) return null;
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  return { file, header: lines[0], entries: lines.slice(1) };
}
function running(header) {
  if (!header || header.pid === process.pid || Date.now() - header.started > 15 * 60000) return false;
  try { process.kill(header.pid, 0); return true; } catch (error) { return error.code === 'EPERM'; }
}

/** Move a file out of the way, never over anything. */
function setAside(target, folder) {
  let dest = path.join(folder, path.basename(target));
  for (let n = 2; present(dest); n++) dest = path.join(folder, n + '-' + path.basename(target));
  fs.mkdirSync(folder, { recursive: true });
  fs.renameSync(target, dest);
}
function clear(target, folder) {
  const stat = present(target);
  if (!stat) return;
  if (stat.isSymbolicLink()) removeLink(target); else setAside(target, folder);
}
/** Undo one entry. Each can be undone twice, because undoing can be cut off as well. */
function undoEntry({ op, target, saved }, folder) {
  if (op === 'created') clear(target, folder);
  else if (op === 'written') {
    if (present(saved) && !(fs.existsSync(target) && fs.readFileSync(target).equals(fs.readFileSync(saved)))) fs.writeFileSync(target, fs.readFileSync(saved));
  } else if (present(saved)) { // moved
    clear(target, folder);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.renameSync(saved, target);
  }
}
/** Undo a journal's entries from `from` on, last first. Returns false if any could not be undone. */
function revert(installationFile, from = 0) {
  const { header, entries } = read(installationFile) || { entries: [] };
  let whole = true;
  for (const entry of entries.slice(from).reverse()) {
    try { undoEntry(entry, path.join(header.backup, '.undone')); } catch (error) { whole = false; console.error('Rollback failed:', error.message); }
  }
  return whole;
}

/** Deal with an install that was cut off, in `home` if one is given. Returns true if one was undone. */
function settle(installationFile, home) {
  const journal = read(installationFile);
  if (!journal) return false;
  if (home && journal.header && path.relative(journal.header.home, path.resolve(home))) throw new Error('The supplied home does not match the recorded home: ' + journal.header.home);
  if (running(journal.header)) throw new Error('Another install is running (process ' + journal.header.pid + '). Wait for it to end.');
  let undone = false;
  if (journal.header && readRecord(installationFile)?.install !== journal.header.id) {
    console.error('The last install was cut off, so what it did is undone first.');
    if (!revert(installationFile)) throw new Error('Not everything could be undone, so nothing else was changed. Close programs that use these files, then run this again.');
    undone = true;
  }
  fs.rmSync(installationFile + '.new', { force: true });
  fs.rmSync(journal.file);
  return undone;
}

/** Start a journal. `note(op, target, saved)` writes one step down: created, written (saved is a copy) or moved. */
function start(installationFile, home, backup) {
  const file = journalOf(installationFile), id = crypto.randomUUID();
  let count = 0;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ id, pid: process.pid, started: Date.now(), home, backup }) + '\n', { flag: 'wx' });
  return {
    id, count: () => count,
    note(op, target, saved) { fs.appendFileSync(file, JSON.stringify({ op, target, saved }) + '\n'); count++; },
    end() { fs.rmSync(file, { force: true }); },
  };
}

module.exports = { writeAtomic, readRecord, setAside, revert, settle, start };
