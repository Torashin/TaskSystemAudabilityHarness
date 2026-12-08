'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { checkout, project, lib, json, digest } = require('./drivers/materials.cjs');
const { verify, relativePin } = require('./drivers/pin.cjs');
const { board, selection, checkOrder } = require('./drivers/run.cjs');

const workloads = { ordinary: ['ordinary75', 'median'], public: ['public'], queue: ['research'], handoff: ['handoff'] };
const models = { codex: 'gpt-6-luna', claude: 'claude-haiku-5-5' };
// The frozen driver meters each attempt at API-equivalent rates even with subscription sign-in.
const allowances = ['44.81', '9.01'];
const usage = 'Usage: node follow-up/unification/subscription.cjs <ordinary|public|queue|handoff> [--ack <reviewed receipt SHA-256>]';

function acknowledgements(args) {
  const hashes = new Set();
  for (let i = 0; i < args.length; i += 2) {
    const hash = args[i + 1];
    if (args[i] !== '--ack' || !/^[0-9a-f]{64}$/i.test(hash || '')) throw Error(usage);
    hashes.add(hash.toLowerCase());
  }
  return hashes;
}

function schedule(item) {
  if (!Object.hasOwn(workloads, item)) throw Error(usage);
  const requests = [];
  for (const workload of workloads[item]) for (const provider of Object.keys(models)) {
    const repeats = workload === 'public' ? 8 : 3;
    for (let n = 1; n <= repeats; n++) for (const arm of n % 2 ? ['deployed', 'candidate'] : ['candidate', 'deployed']) {
      let req;
      try { req = selection([workload, provider, arm, String(n), ...allowances]); }
      catch (err) {
        if (err.message === 'Use the saved deployed runs for this comparison') continue;
        throw err;
      }
      checkOrder(req, requests);
      requests.push(req);
    }
  }
  return requests;
}

function subscriptionEnv() {
  const excluded = /^(?:OPENAI_|ANTHROPIC_|CLAUDE_CODE_(?:OAUTH_TOKEN|USE_BEDROCK|USE_VERTEX|USE_FOUNDRY)|CLAUDE_CONFIG_DIR$|CODEX_API_KEY$|CHATGPT_BASE_URL$)/i;
  return Object.fromEntries(Object.keys(process.env).filter(key => !excluded.test(key)).map(key => [key, process.env[key]]));
}

function checkLogin(provider, response) {
  if (response.error || response.status !== 0) throw Error(provider + ' login status failed');
  if (provider === 'codex') {
    const lines = (response.stdout + '\n' + response.stderr).split(/\r?\n/).map(line => line.trim());
    if (!lines.some(line => /^Logged in (?:using|with) ChatGPT(?:\s*\([^()]+\))?$/i.test(line))) {
      throw Error('The dedicated Codex profile needs ChatGPT sign-in');
    }
  } else {
    let account;
    try { account = JSON.parse(response.stdout); } catch { throw Error('Unreadable Claude sign-in status'); }
    if (account?.loggedIn !== true || account.authMethod !== 'claude.ai' || account.apiProvider !== 'firstParty' || account.subscriptionType !== 'team') {
      throw Error('The Claude profile needs first-party Claude Team sign-in');
    }
  }
}

function inspect(file, req, pin, pinHash, acks) {
  const bytes = fs.readFileSync(file), row = JSON.parse(bytes);
  if (row.pin !== pin || row.pinSha256 !== pinHash ||
      ['id', 'workload', 'provider', 'arm', 'repeat'].some(key => row[key] !== req[key])) throw Error('Receipt identity or pin mismatch: ' + req.id);
  if (row.cleanupError) throw Error('Inspect unresolved trial cleanup: ' + req.id);
  const roles = Object.values(row.roles || {}), codex = req.provider === 'codex';
  let review = row.error || row.startupValid !== true || !row.roles?.worker;
  for (const role of roles) {
    const startup = codex ? role?.startup : role?.evidence;
    const usageModels = codex ? [] : Object.keys(role?.meter || {});
    if ((startup?.model && startup.model !== models[req.provider]) || (codex && startup?.modelProvider && startup.modelProvider !== 'openai') ||
        (startup?.effort && startup.effort !== 'high') || usageModels.some(name => name !== models.claude)) {
      throw Error('Receipt reports an unexpected model or effort: ' + req.id);
    }
    if (!startup?.model || role.error || (codex ? startup.valid !== true || !startup.effort : role.startup !== true || !usageModels.length)) review = true;
  }
  // The ordinary fixture closes its worker at the coding deadline before it starts the reader.
  const timedOut = row.stop === 'wall limit' && row.lowerBound === true ||
    (!row.stop && req.workload === 'ordinary75' && row.roles?.worker?.interrupted === true);
  if ((row.stop || row.lowerBound) && !timedOut) review = true;
  if (review) {
    const hash = createHash('sha256').update(bytes).digest('hex');
    if (!acks.delete(hash)) throw Error('Inspect ' + req.id + ' before continuing. To count the reviewed failure, pass --ack ' + hash);
    console.log('Counted reviewed trial ' + req.id + ' SHA-256 ' + hash);
  }
  return row;
}

function completed(dir, requests, pin, pinHash, acknowledgements = []) {
  const acks = new Set(acknowledgements);
  const names = new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
  if (names.has('trial.lock')) throw Error('A frozen trial holds the lock. Wait for its receipt.');
  for (const name of names) {
    if (name.endsWith('.attempt.json') && !names.has(name.replace(/\.attempt\.json$/, '.receipt.json'))) throw Error('Unfinished attempt: ' + name);
  }
  const saved = [];
  for (const req of requests) {
    const name = req.id + '.receipt.json';
    if (!names.has(name)) continue;
    if (!names.has(req.id + '.attempt.json')) throw Error('Missing attempt for receipt: ' + req.id);
    checkOrder(req, saved);
    inspect(path.join(dir, name), req, pin, pinHash, acks);
    saved.push(req);
  }
  if (acks.size) throw Error('An acknowledgement did not match a reviewed receipt for this item');
  return saved;
}

function run(item, acks) {
  const requests = schedule(item), pin = verify(), pinHash = digest(path.join(checkout, relativePin));
  const rt = lib('benchmark').runtime(), profile = require(path.join(rt.e2e, 'profile.cjs'));
  const dir = path.join(profile.ROOT, 'unified-' + pin.commit);
  const gp = lib('gpt-profile'), codex = json(path.join(project, 'kept-data/2026-12-04-runtime.json'));
  const dedicated = json(path.join(project, 'kept-data/2026-12-04-freeze.json')).sharedProfile;
  const binary = { codex: path.join(codex.source, 'codex.exe'), claude: rt.tools.bin };
  const hashes = { codex: codex.files['codex.exe'], claude: json(path.join(rt.e2e, '../protocol.json')).claude.sha256 };
  if (gp.MODEL !== models.codex || gp.EFFORT !== 'high' || profile.MODEL !== models.claude || profile.EFFORT !== 'high') throw Error('Unexpected frozen model or effort');
  const env = subscriptionEnv(), opts = { env, cwd: checkout, windowsHide: true, encoding: 'utf8' };
  const saved = completed(dir, requests, pin.commit, pinHash, acks);
  for (const req of requests) {
    if (saved.some(r => r.id === req.id)) continue;
    checkOrder(req, saved);
    board(req.workload);
    if (digest(binary[req.provider]) !== hashes[req.provider]) throw Error('Unexpected ' + req.provider + ' executable');
    const codexRun = req.provider === 'codex';
    const args = codexRun ? ['login', 'status'] : ['auth', 'status', '--json'];
    const probeEnv = codexRun ? { ...env, CODEX_HOME: dedicated } : env;
    checkLogin(req.provider, spawnSync(binary[req.provider], args, { ...opts, env: probeEnv, timeout: 30000 }));
    console.log('Starting ' + req.id + ' (' + (saved.length + 1) + '/' + requests.length + ')');
    const driver = path.join(__dirname, 'drivers/run.cjs');
    const child = spawnSync(process.execPath, [driver, req.workload, req.provider, req.arm, String(req.repeat), ...allowances],
      { ...opts, stdio: 'inherit' });
    const file = path.join(dir, req.id + '.receipt.json');
    if (!fs.existsSync(file)) throw Error('Frozen driver stopped without a receipt for ' + req.id + '. Inspect its attempt before resuming.');
    const row = inspect(file, req, pin.commit, pinHash, new Set());
    if (child.error || child.status !== 0) throw Error('Frozen driver exited unsuccessfully for ' + req.id + '. Inspect the saved receipt.');
    console.log('Recorded ' + req.id + (row.lowerBound ? ' (token count is a lower bound)' : ''));
    saved.push(req);
  }
  console.log(item + ': ' + saved.length + '/' + requests.length + ' receipts');
}

if (require.main === module) {
  try { run(process.argv[2], acknowledgements(process.argv.slice(3))); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { schedule, checkLogin, completed, acknowledgements };
