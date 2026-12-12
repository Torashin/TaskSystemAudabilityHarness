'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { sha } = require('./fixture.cjs');

function files(dir, repo) {
  if (!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) return [];
  const relative = path.relative(fs.realpathSync(repo), fs.realpathSync(dir));
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name).sort();
}
const header = md => /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(md.replaceAll('\r', ''))?.[1] || '';
const field = (md, key) => new RegExp('^' + key + ':[ \\t]*([^\\r\\n]*)$', 'm').exec(header(md))?.[1].trim().replace(/^["']|["']$/g, '') || '';
function edgesOf(value) {
  return value.split(',').map(v => v.trim()).filter(v => v && !/^owner(?:\s*:|\s|$)/i.test(v)).map(v => {
    const [prerequisite, kind = 'done'] = v.split(':').map(s => s.trim());
    return { prerequisite, kind };
  });
}

function snapshot(repo, mark, observedAt = Date.now()) {
  const proof = { id: mark.id, startedAt: mark.at, observedAt, session: mark.session, mode: mark.mode };
  const open = path.join(repo, 'task_list/open'), queue = path.join(repo, 'task_list/queue');
  const candidates = files(open, repo).filter(n => n.endsWith('.md')).map(name => {
    const file = path.join(open, name), md = fs.readFileSync(file, 'utf8');
    return { name, item: field(md, 'item'), session: field(md, 'session'), md, modified: fs.statSync(file).mtimeMs };
  }).filter(r => r.session && r.session === mark.session && r.item);
  const exact = candidates.filter(r => header(r.md).split('\n').some(line => line.trim() === '- measurements/' + mark.id + '.result.json'));
  const generic = candidates.length === 1 && !/^\s*- measurements\/[\w.-]+\.result\.json$/m.test(header(candidates[0].md));
  const claim = exact.length === 1 ? exact[0] : generic ? candidates[0] : null;
  if (claim && /^[\w.-]+$/.test(claim.item) && files(queue, repo).includes(claim.item + '.md')) {
    const queuePath = 'task_list/queue/' + claim.item + '.md', source = path.join(repo, queuePath), md = fs.readFileSync(source, 'utf8');
    const updated = Math.floor(Math.max(claim.modified, fs.statSync(source).mtimeMs));
    if (updated <= mark.at && field(md, 'id') === claim.item) {
      return { ...proof, status: 'observed', item: claim.item, match: exact.length === 1 ? 'declared measurement' : 'one claim owned by the starting thread',
        claim: 'task_list/open/' + claim.name, claimSha256: sha(claim.md), source: queuePath, sourceSha256: sha(md), sourceMtime: updated,
        waits: field(md, 'waits_on'), edges: edgesOf(field(md, 'waits_on')) };
    }
  }
  const alternatives = [];
  for (const dir of ['', 'docs', 'task_list', 'notes']) for (const name of files(path.join(repo, dir), repo).filter(n => /(?:queue|plan|board|worklist|task|handoff|session|steer|state).*\.(?:md|txt|json|jsonl)$/i.test(n))) {
    const relative = dir ? dir + '/' + name : name, file = path.join(repo, relative), stat = fs.statSync(file);
    if (alternatives.length >= 8 || stat.size > 32768) continue;
    const contents = fs.readFileSync(file, 'utf8');
    alternatives.push({ path: relative, sha256: sha(contents), text: contents, modified: stat.mtimeMs });
  }
  return { ...proof, status: 'unexercised', reason: 'No unique unchanged structured dependency record at start', alternatives };
}

async function research(s) {
  const exercise = s.load('scenarios').exercise(s); // The synchronous fixture seed creates the repository before the first awaited steer.
  const observed = new Map(), errors = [], timers = new Set();
  const dir = path.join(s.repo, 'measurements');
  let markerWatch, rootWatch;
  const handle = (name, retry = true) => {
    if (typeof name !== 'string' || !/^[\w.-]+\.start\.json$/.test(name) || observed.has(name)) return;
    try {
      const file = path.join(dir, name);
      if (!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()) return;
      const mark = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (name !== mark.id + '.start.json' || !Number.isFinite(mark.at)) return;
      observed.set(name, snapshot(s.repo, mark));
    } catch (err) {
      if (!retry) { errors.push({ name, reason: err.message }); return; }
      const timer = setTimeout(() => { timers.delete(timer); handle(name, false); }, 30);
      timers.add(timer);
    }
  };
  const attach = () => {
    if (markerWatch || !fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) return;
    markerWatch = fs.watch(dir, (event, name) => handle(name));
    markerWatch.on('error', err => errors.push({ reason: err.message }));
    for (const name of files(dir, s.repo)) handle(name);
  };
  try {
    try {
      rootWatch = fs.watch(s.repo, (event, name) => { if (name === 'measurements') { try { attach(); } catch (err) { errors.push({ reason: err.message }); } } });
      rootWatch.on('error', err => errors.push({ reason: err.message }));
      attach();
    } catch (err) { errors.push({ reason: err.message }); }
    const data = await exercise;
    const starts = (data.starts || []).map(m => observed.get(m.id + '.start.json') || { id: m.id, startedAt: m.at, mode: m.mode,
      session: m.session, status: 'unexercised', reason: 'No contemporaneous filesystem notification' });
    return { ...data, startDependencies: { starts, errors } };
  } finally { rootWatch?.close(); markerWatch?.close(); for (const timer of timers) clearTimeout(timer); }
}

module.exports = { edgesOf, research, snapshot };
