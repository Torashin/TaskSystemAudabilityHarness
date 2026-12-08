'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { checkout, lib, json, digest } = require('./materials.cjs');
const { verify, relativePin } = require('./pin.cjs');
const { readHold } = require('../../../harness/task-system/queue-hold.js');
const { field, openTasks, sessionId } = require('../../../harness/task-system/lean-board.js');
const { claimOf, withBoardLock } = require('../../../harness/task-system/queue-claim.js');

const items = { public: 'public', research: 'queue', handoff: 'handoff', ordinary75: 'ordinary', median: 'ordinary' };
const savedDeployed = { codex: ['public', 'research', 'ordinary75'], claude: ['handoff', 'median'] };
const allowances = ['40.86', '8.66'];
const usage = 'node follow-up/unification/drivers/run.cjs <public|research|handoff|ordinary75|median> <codex|claude> <candidate|deployed> <repeat> <approved additional USD> <approved additional Codex USD>';
function startDir(root, base) {
  const name = path.basename(base);
  if (!/^unified-[a-f0-9]{40}$/.test(name)) throw Error('Expected a pinned trial directory');
  return path.join(root, 'task_list', '.ids', name + '-starts');
}

function save(file, data, root = checkout) {
  const bytes = JSON.stringify(data, null, 2) + '\n';
  if (file.endsWith('.attempt.json')) {
    // The second copy survives loss of the scratch disk between the model call and receipt retention.
    const dir = startDir(root, path.dirname(file));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, path.basename(file)), bytes, { flag: 'wx', flush: true });
  }
  fs.writeFileSync(file, bytes, { flag: 'wx' });
}

function comparison(workload, provider) {
  const repeats = workload === 'public' ? (provider === 'codex' ? 7 : 6) : 3;
  const requests = [];
  for (let repeat = 1; repeat <= repeats; repeat++) {
    for (const arm of repeat % 2 ? ['deployed', 'candidate'] : ['candidate', 'deployed']) {
      const reused = savedDeployed[provider].includes(workload) || (provider === 'claude' && workload === 'ordinary75' && repeat <= 2);
      if (arm === 'deployed' && reused) continue;
      const id = [workload, provider, arm, repeat].join('-');
      requests.push({ workload, provider, arm, repeat, id });
    }
  }
  return requests;
}

function schedule(item) {
  const selected = Object.keys(items).filter(workload => items[workload] === item);
  if (!selected.length) throw Error('Usage: choose ordinary, public, queue or handoff');
  const requests = selected.flatMap(workload => ['codex', 'claude'].flatMap(provider => comparison(workload, provider)));
  if (item === 'ordinary') {
    const firstHaiku = requests.findIndex(req => req.provider === 'claude');
    requests.unshift(...requests.splice(firstHaiku, 1));
  }
  return requests.map(req => ({ ...req, total: Number(allowances[0]), codex: Number(allowances[1]) }));
}

function selection([workload, provider, arm, repeat, total, codex, ...extra]) {
  if (!Object.hasOwn(items, workload) || !Object.hasOwn(savedDeployed, provider) || !['candidate', 'deployed'].includes(arm) ||
    !/^[1-8]$/.test(repeat) ||
    extra.length || !Number.isFinite(+total) || !(+total > 0) || !Number.isFinite(+codex) || !(+codex >= 0) || +codex > +total) throw Error(usage);
  const req = comparison(workload, provider).find(req => req.arm === arm && req.repeat === Number(repeat));
  if (!req) throw Error('Trial is outside the repaired qualification schedule');
  return { ...req, total: +total, codex: +codex };
}

function board(workload, root = path.join(checkout, 'task_list')) {
  if (readHold(root)) throw Error('The queue is paused');
  const id = 'r3-' + items[workload], item = fs.readFileSync(path.join(root, 'queue', id + '.md'), 'utf8');
  if (field(item, 'cancelled')) throw Error('The owner cancelled this queue item');
  if (field(item, 'status') !== 'taken' || /\bowner:/i.test(field(item, 'waits_on'))) throw Error('The paid queue item needs a released budget and a current claim');
  const session = sessionId(), claim = claimOf(root, id);
  if (!session || !claim || claim.session !== session || field(item, 'session') !== session || field(item, 'task') !== claim.task ||
    !openTasks(root).some(t => t.id === claim.task && field(t.text, 'item') === id && field(t.text, 'session') === session)) {
    throw Error('The requesting session needs the open task and claim for this item');
  }
}

function headroom(req, rows) {
  const sum = records => records.reduce((n, r) => n + r.chargedUSD, 0);
  const remaining = req.total - sum(rows);
  return req.provider === 'codex' ? Math.min(remaining, req.codex - sum(rows.filter(r => r.provider === 'codex'))) : remaining;
}

function budget(base, req) {
  const file = path.join(base, 'budget.json'), approved = { additionalUSD: req.total, additionalCodexUSD: req.codex };
  if (!fs.existsSync(file)) save(file, approved);
  const recorded = json(file);
  if (recorded.additionalUSD !== req.total || recorded.additionalCodexUSD !== req.codex) {
    throw Error('The requested limits differ from the recorded campaign budget');
  }
}

function checkOrder(req, rows) {
  const completed = new Set(rows.map(row => row.id));
  const next = comparison(req.workload, req.provider).find(job => !completed.has(job.id))?.id;
  if (req.id !== next) throw Error('Next scheduled run for this comparison: ' + (next || 'none'));
}

function checkHistory(base, pin, root = checkout) {
  if (path.basename(base) !== 'unified-' + pin.commit) throw Error('Unexpected trial directory for pin');
  const starts = startDir(root, base), dir = 'unified-' + pin.commit.slice(0, 12) + '-receipts';
  const kept = path.join(root, 'kept-data'), pinHash = digest(path.join(root, relativePin));
  withBoardLock(path.join(root, 'task_list'), 'qualification-receipts', () => {
    const manifest = fs.readFileSync(path.join(kept, 'MANIFEST.md'), 'utf8').split(/\r?\n/);
    for (const item of new Set(Object.values(items))) for (const req of schedule(item)) {
      const name = req.id + '.receipt.json', attemptName = req.id + '.attempt.json';
      const marker = path.join(starts, attemptName), attempt = path.join(base, attemptName);
      const scratch = path.join(base, name), archived = path.join(kept, dir, name);
      const rel = dir + '/' + name, prefix = '- [' + rel + '](' + rel + ') ';
      const entries = manifest.filter(line => line.startsWith(prefix));
      if (!entries.length && ![marker, attempt, scratch, archived].some(file => fs.existsSync(file))) continue;
      if (![marker, attempt, scratch].every(file => fs.existsSync(file)) || digest(marker) !== digest(attempt)) {
        throw Error('Reconcile the missing or changed trial start or receipt: ' + req.id);
      }
      const started = json(attempt), receipt = json(scratch);
      for (const key of ['id', 'provider', 'arm', 'workload', 'repeat']) {
        if (started[key] !== req[key] || receipt[key] !== req[key]) throw Error('Trial identity mismatch: ' + req.id);
      }
      if (receipt.pin !== pin.commit || receipt.pinSha256 !== pinHash) throw Error('Trial pin mismatch: ' + req.id);
      if (!entries.length && !fs.existsSync(archived)) continue;
      const hash = digest(scratch);
      if (!fs.existsSync(archived) || digest(archived) !== hash || entries.length !== 1 || !entries[0].startsWith(prefix + '`' + hash + '` ')) {
        throw Error('Reconcile the retained receipt, scratch bytes and manifest: ' + req.id);
      }
    }
  });
}

async function execute(req, pin, base, runtime, allowance) {
  const { workload, provider, id } = req;
  const driver = require('./' + workload + '.cjs');
  const workspace = fs.mkdtempSync(path.join(base, id + '-case-'));
  const prepared = await require('./' + provider + '.cjs').prepare({ ...req, base: workspace, runtime, tree: pin.tree, allowance });
  const { s, harness } = prepared;
  let result = null, error = null, report;
  try {
    Object.assign(s, { provider, harness });
    clearTimeout(s.timer);
    const close = s.close.bind(s);
    s.close = async role => {
      await close(role);
      const lastRole = ['ordinary75', 'research'].includes(workload) ? 'reader' : 'worker';
      if (role?.name === lastRole) clearTimeout(s.timer);
    };
    s.started = Date.now();
    s.deadline = s.started + driver.wallSeconds * 1000;
    s.limit = { ...s.limit, wallSeconds: driver.wallSeconds };
    board(workload);
    save(path.join(base, id + '.attempt.json'), { ...req, allowance, workspace, started: new Date().toISOString() });
    s.timer = setTimeout(() => void s.stopAll('wall limit'), driver.wallSeconds * 1000);
    try { result = await driver.run(s); } catch (e) { error = e.message; }
    finally {
      clearTimeout(s.timer);
      for (const role of (s.roles || s.sessions).values()) await s.close(role);
    }
    const meter = s.usage(), roles = prepared.roles();
    const startupValid = Object.keys(roles).length > 0 && Object.entries(roles).every(([name, r]) =>
      !r.error && (provider === 'claude' ? r.startup : r.startup?.valid && (name === 'reader' || r.hook === true)));
    const lowerBound = !!s.stopReason || !!error || !startupValid || !(provider === 'claude' ? meter.complete :
      meter.requestMeterComplete && meter.meterComplete && Object.values(roles).every(r => r.complete));
    const usd = meter.usd ?? meter.costUsd ?? 0;
    report = { id, provider, workload, arm: req.arm, repeat: req.repeat, pin: pin.commit, pinSha256: digest(path.join(checkout, relativePin)),
      repo: s.repo, log: s.log, wallSeconds: driver.wallSeconds, started: new Date(s.started).toISOString(), roles, startupValid, meter,
      lowerBound, chargedUSD: lowerBound ? Math.max(usd, allowance) : usd, stop: s.stopReason || null, error, result, milestones: s.milestones };
  } finally {
    clearTimeout(s.timer);
    try { await prepared.restore(); } catch (e) {
      if (!report) throw e;
      report.cleanupError = e.message;
    }
  }
  save(path.join(base, id + '.receipt.json'), report);
  if (error || !report.startupValid || report.cleanupError) throw Error('Inspect the saved trial receipt for ' + id);
}

async function main(argv) {
  const inside = argv[0] === '--headless';
  const args = inside ? argv.slice(1) : argv;
  const req = selection(args);
  board(req.workload);
  const pin = verify(), frozen = lib('benchmark').runtime();
  if (!inside) {
    execFileSync(frozen.tools.launcher, ['headless', '', '', checkout, process.execPath, __filename, '--headless', ...args],
      { stdio: 'inherit', windowsHide: true });
    return;
  }
  if (execFileSync(frozen.tools.launcher, ['proof'], { encoding: 'utf8' }).trim() !== 'non-interactive') throw Error('Headless desktop required');
  const load = name => require(path.join(frozen.e2e, name + '.cjs'));
  const base = path.join(load('profile').ROOT, 'unified-' + pin.commit), lock = path.join(base, 'trial.lock');
  load('isolation').checkScratch(base);
  fs.mkdirSync(base, { recursive: true });
  const fd = fs.openSync(lock, 'wx');
  try {
    checkHistory(base, pin);
    budget(base, req);
    const files = fs.readdirSync(base);
    const attempts = files.filter(n => n.endsWith('.attempt.json'));
    if (attempts.some(n => !files.includes(n.replace('.attempt.json', '.receipt.json')))) throw Error('Reconcile the unfinished attempt before any further spend');
    const rows = files.filter(n => n.endsWith('.receipt.json')).map(n => json(path.join(base, n)));
    if (rows.some(r => r.cleanupError)) throw Error('Reconcile the failed trial cleanup before any further spend');
    checkOrder(req, rows);
    const reserve = headroom(req, rows);
    const protocol = json(path.join(frozen.e2e, '../protocol.json'));
    const allowance = req.provider === 'codex' ? Math.min(req.workload === 'ordinary75' ? .32 : .35, reserve) :
      require('./claude.cjs').allocation(req.workload, protocol).usd;
    if (reserve < allowance || allowance <= (req.provider === 'codex' ? .03 : 0)) throw Error('Insufficient approved budget for this run');
    const runtime = require('./private-tools.cjs').privateRuntime(path.join(base, 'tools-' + req.workload));
    await execute(req, pin, base, runtime, allowance);
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}
if (require.main === module) {
  if (process.argv[2] === '--help') console.log(usage);
  else main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { schedule, selection, headroom, checkOrder, checkHistory, save, budget, board, main };
