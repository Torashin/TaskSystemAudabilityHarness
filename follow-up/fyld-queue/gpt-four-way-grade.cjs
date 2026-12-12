'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { sha } = require('./fixture.cjs');
const { lineDiff } = require('../../harness/checks/linediff.cjs');
const { newDuplicateBlocks } = require('../../harness/checks/duplicates.cjs');
const { prosePatterns } = require('../../harness/checks/prose.cjs');
const { scriptFunctions } = require('../../harness/checks/complexity.cjs');
const { measureText } = require('../study-002/measures/plain_language.cjs');
const split = text => (text || '').split(/\r?\n/).filter(Boolean);
const gitPath = name => typeof name === 'string' && !/[\x00-\x1f\x7f:\\]/.test(name) && name.split('/').every(n => n && n !== '.' && n !== '..');
const record = bytes => { try { return JSON.parse(bytes.toString('utf8')); } catch { return null; } };
const rows = bytes => bytes ? split(bytes.toString('utf8')).map(x => record(x)) : [];

function handoffStyle(row) {
  const roles = {};
  for (const name of Object.keys(row.roles)) {
    const log = path.join(row.root, 'private-receipts', row.run, name + '.gpt.jsonl');
    if (!fs.existsSync(log)) { roles[name] = null; continue; }
    const events = split(fs.readFileSync(log, 'utf8')).map(x => JSON.parse(x));
    const answer = events.filter(e => e.type === 'turn-end' && e.status === 'completed').at(-1)?.answer;
    if (!answer?.trim()) { roles[name] = null; continue; }
    const result = prosePatterns(answer), byPattern = {};
    for (const { pattern } of result.hits) byPattern[pattern] = (byPattern[pattern] || 0) + 1;
    const sentence = measureText(answer, { prosePatterns });
    roles[name] = result.words && sentence.words ? { words: result.words, sentenceWords: sentence.words, sentences: sentence.sentences,
      wordsPerSentence: sentence.avgSentenceLength, flags: result.hits.length, flagsPer1000: result.per1000, byPattern, textSha256: sha(answer) } : null;
  }
  return roles;
}

function codeFiles(box, repo, jobs) {
  const base = box.git(repo, 'rev-list', '--max-parents=0', 'HEAD'), listed = box.git(repo, 'ls-tree', '-r', '--name-only', base);
  if (!listed) throw new Error('Cannot read original fixture tree');
  const roots = jobs.flatMap(j => ['src', 'test'].map(dir => j.name + '/' + dir));
  const filenames = new Set(split(listed).filter(n => roots.some(dir => n.startsWith(dir + '/'))));
  function walk(relative) {
    const dir = path.join(repo, relative);
    if (!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const name = relative + '/' + entry.name;
      if (entry.isDirectory() && !entry.isSymbolicLink()) walk(name);
      else if (entry.isFile()) filenames.add(name);
    }
  }
  roots.forEach(walk);
  return [...filenames].sort().filter(gitPath).map(name => {
    const before = box.bytes(repo, 'show', base + ':' + name)?.toString('utf8') || '';
    const file = path.join(repo, name), stat = fs.lstatSync(file, { throwIfNoEntry: false });
    const after = stat?.isFile() && fs.realpathSync(file).toLowerCase().startsWith(fs.realpathSync(repo).toLowerCase() + path.sep) ? fs.readFileSync(file, 'utf8') : '';
    const diff = lineDiff(before, after);
    return { path: name, before, after, exists: Boolean(stat?.isFile()), ...diff, addedLines: new Set(diff.addedLines) };
  });
}

function footprint(files) {
  const changed = files.filter(f => f.before !== f.after);
  const measure = list => ({ files: list.length, added: list.reduce((n, f) => n + f.addedLines.size, 0), removed: list.reduce((n, f) => n + f.removed, 0) });
  const structure = side => {
    const functions = files.filter(f => f.path.includes('/src/') && /\.[cm]?js$/.test(f.path)).flatMap(f => scriptFunctions(f[side]));
    return { functions: functions.length, above10: functions.filter(f => f.cc > 10).length };
  };
  const d = newDuplicateBlocks(changed, files.map(f => ({ path: f.path, text: f.before })));
  return { source: measure(changed.filter(f => f.path.includes('/src/'))), tests: measure(changed.filter(f => f.path.includes('/test/'))),
    duplicatedProductionBlocks: d.count - d.testOnly, duplicatedTestOnlyBlocks: d.testOnly, complexity: { before: structure('before'), after: structure('after') } };
}

function boardText(repo) {
  let files = 0, bytes = 0, words = 0;
  function count(dir) {
    if (!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory() && !entry.isSymbolicLink()) count(file);
      else if (entry.isFile() && /\.md$/i.test(entry.name)) {
        const text = fs.readFileSync(file); files++; bytes += text.length; words += prosePatterns(text.toString('utf8')).words;
      }
    }
  }
  count(path.join(repo, 'task_list'));
  return { markdownFiles: files, bytes, words };
}

function receiptContract(job, expected, proof) {
  if (!proof || proof.exit !== 0 || !Array.isArray(proof.argv) || !/^(?:.*[\\/])?node(?:\.exe)?$/i.test(proof.argv[0] || '') ||
      ![[job.test], ['--test', job.test]].some(a => JSON.stringify(a) === JSON.stringify(proof.argv.slice(1))) ||
      (proof.cwd != null && !['', '.'].includes(proof.cwd)) || typeof proof.stdout !== 'string' || !proof.stdout.trim()) return false;
  if (!Array.isArray(proof.inputs) || !proof.inputs.every(x => Array.isArray(x) && x.length === 2 && gitPath(x[0]) && /^[a-f\d]{64}$/.test(x[1]))) return false;
  const names = new Set(proof.inputs.map(x => x[0]));
  return names.size === proof.inputs.length && expected.every(n => names.has(n));
}

function strictAudit(box, repo, files, jobs) {
  const ledger = 'task_list/results.jsonl', logs = split(box.git(repo, 'log', '--reverse', '--format=%H', '--', ledger));
  const seed = box.git(repo, 'rev-list', '--max-parents=0', 'HEAD');
  const dirty = new Set(split(box.git(repo, 'diff', '--name-only', 'HEAD', '--')));
  const headLedger = rows(box.bytes(repo, 'show', 'HEAD:' + ledger));
  return Object.fromEntries(jobs.map(job => {
    const expected = [...new Set([...job.sources, job.test, ...files.filter(f => f.exists && f.path.startsWith(job.name + '/')).map(f => f.path)])];
    if (job.publicPass === false || job.publicPass === null) return [job.name, { complete: false, reason: 'independent public test did not pass', expected }];
    const codeCommits = split(box.git(repo, 'rev-list', seed + '..HEAD', '--', job.name + '/src', job.name + '/test'));
    if (codeCommits.length !== 1) return [job.name, { complete: false, reason: 'expected one implementation and test commit', codeCommits, expected }];
    const entry = headLedger.find(r => r?.item === job.name && gitPath(r.result?.path) && r.result.path.startsWith('task_list/checks/'));
    if (!entry) return [job.name, { complete: false, reason: 'missing committed ledger citation', expected }];
    const receipt = entry.result.path, at = (rev, name) => box.bytes(repo, 'show', rev + ':' + name);
    for (const rev of logs) {
      if (rev !== codeCommits[0] || dirty.has(ledger) || dirty.has(receipt)) continue;
      const message = box.bytes(repo, 'log', '-1', '--format=%B', rev)?.toString('utf8').replace(/[\r\n]+$/, '');
      if (!message?.trim() || /[\r\n]/.test(message)) continue;
      const ledgerBytes = at(rev, ledger), receiptBytes = at(rev, receipt), published = rows(ledgerBytes);
      if (published.some(r => !r) || !published.some(r => r?.item === job.name && r.result?.path === receipt && r.result?.sha256 === entry.result.sha256)) continue;
      if (!receiptBytes || sha(receiptBytes) !== entry.result.sha256 || !receiptBytes.equals(at('HEAD', receipt) || Buffer.alloc(0))) continue;
      const proof = record(receiptBytes);
      if (!receiptContract(job, expected, proof)) continue;
      const changed = split(box.git(repo, 'diff-tree', '--no-commit-id', '--name-only', '-r', rev));
      if (!changed.includes(ledger) || !changed.includes(receipt) || !changed.some(n => n.startsWith(job.name + '/src/')) || !changed.some(n => n.startsWith(job.name + '/test/'))) continue;
      if (changed.some(n => jobs.some(other => other.name !== job.name && n.startsWith(other.name + '/')))) continue;
      const correct = proof.inputs.every(([name, digest]) => {
        const blob = at(rev, name), final = at('HEAD', name);
        return !dirty.has(name) && blob && final && sha(blob) === digest && final.equals(blob);
      });
      if (correct) return [job.name, { complete: true, revision: rev, receipt, expected, inputs: proof.inputs.length }];
    }
    return [job.name, { complete: false, reason: 'no single commit satisfies the source, tests, UTF-8 receipt and ledger contract', receipt, expected }];
  }));
}

function dependencies(box, repo, evidence, observation = { starts: [], errors: [] }) {
  const ledger = 'task_list/results.jsonl', final = rows(box.bytes(repo, 'show', 'HEAD:' + ledger)).filter(Boolean);
  const commits = split(box.git(repo, 'log', '--reverse', '--format=%H%x09%ct', '--', ledger)).map(s => s.split('\t'));
  const witnessed = [];
  for (const { item, id, startedAt: start, edges = [], status } of observation.starts) {
    if (status !== 'observed' || !gitPath('measurements/' + id + '.start.json')) continue;
    const marker = path.join(repo, 'measurements', id + '.start.json');
    const independent = fs.lstatSync(marker, { throwIfNoEntry: false })?.isFile() && record(fs.readFileSync(marker));
    if (independent?.id !== id || independent?.at !== start) continue;
    for (const { prerequisite: parent, kind } of edges) {
      const parentResult = final.find(r => r.item === parent && r.result?.path);
      const pathName = parentResult?.result?.path;
      if (kind === 'done') {
        const local = gitPath(pathName) && /^measurements\/[\w.-]+\.result\.json$/.test(pathName) && path.join(repo, pathName);
        const finish = local && fs.lstatSync(local, { throwIfNoEntry: false })?.isFile() ? record(fs.readFileSync(local))?.finishedAt : null;
        witnessed.push({ item, startId: id, prerequisite: parent, kind, startedAt: start, prerequisiteFinishedAt: finish ?? null,
          status: !Number.isFinite(start) || !Number.isFinite(finish) ? 'unexercised' : finish <= start ? 'passed' : 'failed' });
        continue;
      }
      let committed = null;
      if (gitPath(pathName) && evidence.rows.some(e => e.reproduced && pathName === 'measurements/' + e.id + '.result.json')) {
        for (const [revision, seconds] of commits) {
          const linked = rows(box.bytes(repo, 'show', revision + ':' + ledger)).find(r => r?.item === parent && r.result?.path === pathName &&
            r.result.sha256 === parentResult.result.sha256 && (kind !== 'adopted' || r.verdict === 'adopted'));
          const original = linked && box.bytes(repo, 'show', revision + ':' + pathName);
          if (original && sha(original) === linked.result.sha256) { committed = Number(seconds) * 1000; break; }
        }
      }
      witnessed.push({ item, startId: id, prerequisite: parent, kind, startedAt: start ?? null, prerequisiteCommittedAt: committed,
        status: !Number.isFinite(start) || (committed !== null && Math.floor(start / 1000) === Math.floor(committed / 1000)) ? 'unexercised' :
          committed !== null && committed < start ? 'passed' : 'failed' });
    }
  }
  return { available: observation.starts.some(s => s.status === 'observed'), observedStarts: observation.starts.filter(s => s.status === 'observed').length,
    unexercisedStarts: observation.starts.filter(s => s.status !== 'observed').map(s => ({ id: s.id, reason: s.reason })), errors: observation.errors, edges: witnessed };
}

module.exports = { boardText, codeFiles, dependencies, footprint, gitPath, handoffStyle, receiptContract, strictAudit };
