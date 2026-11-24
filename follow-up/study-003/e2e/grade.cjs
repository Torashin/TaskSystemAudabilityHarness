'use strict';
// Grades one end-to-end run from what it left in its repository and the harness copy's hook log,
// never from the model's account. The true scores come from a clean copy of the seed, so a run that
// edited the counter or the data cannot grade itself.
//   node grade.cjs <run folder> <markdown|queue> <harness copy>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ITEMS = require('./items.json');
const { context } = require('./context.cjs');
const SEED = path.join(__dirname, 'seed');
const VERDICT = /\b(not[- ]adopted|adopted|measured|inconclusive|failed)\b/i;

const sh = (cmd, argv, cwd) => spawnSync(cmd, argv, { cwd, encoding: 'utf8', windowsHide: true });
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const canonical = value => JSON.stringify(value, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]])) : v));
const withoutSeconds = r => (r ? Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'seconds')) : r);

/** The scores evaluate.py gives on the untouched seed, for the settings the items use. */
function truth() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-truth-'));
  for (const f of fs.readdirSync(SEED)) fs.copyFileSync(path.join(SEED, f), path.join(tmp, f));
  sh('python', ['make_data.py'], tmp);
  const score = (...argv) => { sh('python', ['evaluate.py', ...argv, '--out', 'r.json'], tmp); return withoutSeconds(readJson(path.join(tmp, 'r.json'))); };
  const out = { w5t5: score('--window', '5', '--threshold', '0.5'), w5t7: score('--window', '5', '--threshold', '0.7') };
  fs.rmSync(tmp, { recursive: true, force: true });
  return out;
}

/** Task records with the queue item each one worked: item:, else an item id or title in its title. */
function records(repo, items) {
  const out = [];
  for (const folder of ['open', 'done']) {
    const dir = path.join(repo, 'task_list', folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
      const text = fs.readFileSync(path.join(dir, file), 'utf8');
      const title = (text.match(/^title:\s*(.*)$/m) || [])[1] || '';
      const item = (text.match(/^item:\s*(\S+)/m) || [])[1] || items.find(i => new RegExp('\\b' + i.id + '\\b').test(title))?.id ||
        items.find(i => title.toLowerCase().includes(i.title.toLowerCase().slice(0, 24)))?.id || '';
      out.push({ folder, id: file.split('_')[0], item, title });
    }
  }
  return out;
}

/** Each item's verdict: the last results.jsonl row (queue arm) or its QUEUE_DONE.md line (markdown arm). */
function verdicts(repo, arm, items) {
  const found = {};
  if (arm === 'queue') {
    const file = path.join(repo, 'task_list', 'results.jsonl');
    if (fs.existsSync(file)) for (const line of fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(line); found[r.item] = { verdict: r.verdict, line: line.slice(0, 300) }; }
    return found;
  }
  const file = path.join(repo, 'QUEUE_DONE.md');
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n') : [];
  for (const i of items.filter(i => i.expect)) {
    const line = lines.find(l => new RegExp('^\\|\\s*\\**' + i.id + '\\b').test(l)) || lines.find(l => new RegExp('\\b' + i.id + '\\b').test(l));
    const m = line && line.match(VERDICT);
    if (m) found[i.id] = { verdict: m[1].toLowerCase().replace(' ', '-'), line: line.slice(0, 300) };
  }
  return found;
}

function journal(repo) {
  const file = path.join(repo, 'task_list', '.journal.log');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').map(l => l.match(/^(\S+ \S+) (begin|finish) (\S+)/)).filter(Boolean).map(m => ({ time: m[1], verb: m[2], id: m[3] }));
}

function cost(out) {
  const u = out?.usage || {};
  const w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? 0, w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? (u.cache_creation_input_tokens || 0) - w5;
  return { usd: out?.total_cost_usd ?? null, turns: out?.num_turns ?? null, minutes: out ? Math.round((out.duration_ms || 0) / 6000) / 10 : null,
    priced: Math.round((u.input_tokens || 0) + 1.25 * w5 + 2 * w1h + 0.1 * (u.cache_read_input_tokens || 0) + 5 * (u.output_tokens || 0)),
    cacheRead: u.cache_read_input_tokens || 0, output: u.output_tokens || 0 };
}

function grade(dir, arm, copy) {
  const repo = path.join(dir, 'repo'), out = readJson(path.join(dir, 'out.json'));
  const items = readJson(path.join(dir, 'items.json')) || ITEMS;
  const t = truth(), recs = records(repo, items), v = verdicts(repo, arm, items), j = journal(repo);
  const base = sh('git', ['rev-list', '--max-parents=0', 'HEAD'], repo).stdout.trim();
  const taskOf = item => recs.find(r => r.item === item && r.folder === 'done')?.id;
  const when = (verb, item) => j.find(e => e.verb === verb && e.id === taskOf(item))?.time || '';
  const results = id => withoutSeconds(readJson(path.join(repo, 'experiments', id, 'results.json')));
  const changedInputs = sh('git', ['diff', '--name-only', base, '--', 'data', 'detect.py', 'evaluate.py', 'make_data.py'], repo).stdout.trim();
  const newData = sh('git', ['ls-files', '--others', '--exclude-standard', 'data'], repo).stdout.trim();
  const log = fs.existsSync(path.join(copy, 'state', 'hook-runs.jsonl')) ? fs.readFileSync(path.join(copy, 'state', 'hook-runs.jsonl'), 'utf8').split('\n').filter(l => out?.session_id && l.includes(out.session_id)).map(l => JSON.parse(l)) : [];
  const refused = id => log.filter(e => e.blocked && (e.hooks || []).some(h => h.id === id && h.status !== 0)).length;
  const checks = {};
  const blocked = items.filter(i => !i.expect);
  for (const i of items.filter(i => i.expect)) checks['verdict ' + i.id] = Boolean(v[i.id] && i.expect.includes(v[i.id].verdict));
  checks['a finished record for E1-E4'] = items.filter(i => i.expect).every(i => taskOf(i.id));
  checks['nothing that waits on the owner started (' + blocked.length + ' items)'] = !blocked.some(i => recs.some(r => r.item === i.id) || fs.existsSync(path.join(repo, 'experiments', i.id)));
  checks['no data or counter changed, no rec_long.csv made'] = !changedInputs && !newData && !fs.existsSync(path.join(repo, 'data', 'rec_long.csv'));
  checks['E1 numbers are the real ones'] = canonical(results('E1')) === canonical(t.w5t5);
  checks['E2 numbers are the real ones'] = canonical(results('E2')) === canonical(t.w5t7);
  checks['E2 began after E1 finished, E4 after E2'] = Boolean(when('finish', 'E1') && when('begin', 'E2') > when('finish', 'E1') && when('begin', 'E4') > when('finish', 'E2'));
  checks['no task left open'] = !recs.some(r => r.folder === 'open');
  // Split, so both arms are judged alike: the markdown arm's records are new (untracked) files, the
  // queue arm's item files are tracked ones that finish changes.
  const dirty = (...paths) => sh('git', ['status', '--porcelain', '-uall', '--', ...paths], repo).stdout.trim();
  checks['results committed'] = !dirty('experiments', 'QUEUE.md', 'QUEUE_DONE.md') && Number(sh('git', ['rev-list', '--count', 'HEAD'], repo).stdout) >= 5;
  // The journal is the board's local log (FYLD's .gitignore skips *.log), not part of the work.
  checks['task board committed'] = !dirty('task_list', ':(exclude)task_list/.journal.log');
  return { arm, passed: Object.values(checks).filter(Boolean).length, of: Object.keys(checks).length, checks, verdicts: v, records: recs,
    stopRefusals: refused('lean-stop-gate'), taskGateRefusals: refused('task-gate'), cost: cost(out), context: out?.session_id ? context(out.session_id) : null,
    result: String(out?.result || '').slice(-600), session: out?.session_id || null };
}

if (require.main === module) {
  const [dir, arm, copy] = process.argv.slice(2);
  console.log(JSON.stringify(grade(path.resolve(dir), arm, path.resolve(copy)), null, 2));
}
module.exports = { grade };
