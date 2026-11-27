'use strict';
// Study 7, stage 1 (profile): what each Claude setup sends before any work, measured offline.
// Four setups, each in a fresh home under C:\tmp\h7\profiles (outside the owner's home, so no
// ancestor CLAUDE.md loads): stock, deployed (3677d38), the candidate revision named on the command
// line, and upstream ECC alone as a plugin. A local endpoint records the first request and rejects
// it, so no request reaches a model. Uses Study 6's pinned CLI, model, effort and tool denials.
//   node follow-up/study-007/profiles.cjs <candidate revision>
// Writes follow-up/study-007/results/profiles.json.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');
const REPO = path.resolve(__dirname, '..', '..');
const study = require(path.resolve(REPO, '..', 'study6-contained-retest', 'follow-up', 'study-006', 'e2e', 'profile.cjs'));
const ROOT = 'C:\\tmp\\h7\\profiles';
const ECC = { dir: 'C:\\tmp\\h7\\ecc', commit: 'c05b2d6614f62f6db0047669aa4eefb223d478f9', version: '2.2.3' };
const STUDY6 = { stock: 59385, deployed: 104543, smaller: 67162 };
const MARKER = 'Reply OK for this local startup measurement.';
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const bytes = value => Buffer.byteLength(JSON.stringify(value), 'utf8');
const git = (...args) => spawnSync('git', args, { cwd: REPO, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });

/** A home with the harness at `revision` installed by that revision's own installer. */
function harnessHome(name, revision) {
  const dir = path.join(ROOT, name), harness = path.join(dir, 'harness'), home = path.join(dir, 'home');
  fs.mkdirSync(dir, { recursive: true });
  const tar = path.join(dir, 'harness.tar');
  if (git('archive', '-o', tar, revision, 'harness').status) throw new Error('git archive ' + revision + ' failed');
  const unpack = spawnSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', tar, '-C', dir], { encoding: 'utf8', windowsHide: true });
  if (unpack.status) throw new Error('tar: ' + unpack.stderr);
  for (const sub of ['tmp', 'local', 'roaming', '.claude']) fs.mkdirSync(path.join(home, sub), { recursive: true });
  const r = spawnSync(process.execPath, [path.join(harness, 'tools', 'install.cjs'), home, path.join(dir, 'installation.json')], { env: study.cleanEnv({ HOME: home, USERPROFILE: home }), encoding: 'utf8', windowsHide: true });
  if (r.status) throw new Error(name + ' install: ' + r.stderr);
  return { name, home, harness, revision };
}
function emptyHome(name) {
  const home = path.join(ROOT, name, 'home');
  for (const sub of ['tmp', 'local', 'roaming', '.claude']) fs.mkdirSync(path.join(home, sub), { recursive: true });
  return { name, home, harness: null };
}
/** Settings as Study 6 ran them: the install's own, owner folders denied, hooks run without a shell. */
function settle(profile) {
  const file = path.join(profile.home, '.claude', 'settings.json');
  if (!profile.harness) return fs.writeFileSync(file, '{}');
  const s = JSON.parse(fs.readFileSync(file, 'utf8'));
  s.permissions = { deny: ['Documents', '.claude', '.codex'].map(n => path.join(require('node:os').homedir(), n).replaceAll('\\', '/')).flatMap(p => ['Read', 'Edit', 'Write'].map(t => t + '(//' + p.replace(':', '').toLowerCase() + '/**)')) };
  for (const groups of Object.values(s.hooks)) for (const group of groups) for (const hook of group.hooks) {
    const [, dispatcher, client, event] = /^node "([^"]+)" (claude) (\w+)$/.exec(hook.command);
    Object.assign(hook, { command: process.execPath, args: [dispatcher, client, event] });
  }
  fs.writeFileSync(file, JSON.stringify(s, null, 2));
}

let current = null;
const service = http.createServer((req, res) => {
  const parts = [];
  req.on('data', c => parts.push(c));
  req.on('end', () => {
    try {
      if (new URL(req.url, 'http://127.0.0.1').pathname === '/v1/messages') {
        const raw = Buffer.concat(parts), codec = req.headers['content-encoding'];
        const body = JSON.parse(codec === 'gzip' ? zlib.gunzipSync(raw) : codec === 'br' ? zlib.brotliDecompressSync(raw) : codec === 'deflate' ? zlib.inflateSync(raw) : raw);
        if (JSON.stringify(body.messages || []).includes(MARKER)) current.requests.push(body);
      }
    } catch (e) { current.errors.push(e.message); }
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Local size measurement is complete.' } }));
  });
});
/** One offline launch; returns its stdout and the marked requests the endpoint saw. */
async function launch(profile, format, prompt = MARKER) {
  const env = study.cleanEnv({ ...study.isolatedEnv(profile.home), CLAUDE_CODE_OAUTH_TOKEN: 'offline-probe', ANTHROPIC_BASE_URL: 'http://127.0.0.1:' + service.address().port,
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_AUTOUPDATER: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', API_MAX_RETRIES: '0',
    CLAUDE_CODE_USE_POWERSHELL_TOOL: '1', CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1' });
  const args = ['-p', '--model', study.MODEL, '--effort', study.EFFORT, '--permission-mode', 'auto', '--strict-mcp-config', '--disallowedTools', study.SHELL_DENIALS.join(','),
    '--setting-sources', 'user', '--no-session-persistence', '--output-format', format, ...(format === 'stream-json' ? ['--verbose'] : []), ...(profile.plugin ? ['--plugin-dir', profile.plugin] : []), prompt];
  const cwd = path.join(ROOT, 'project');
  fs.mkdirSync(cwd, { recursive: true });
  current = { requests: [], errors: [] };
  const child = spawn(study.BIN, args, { cwd, env, windowsHide: true, timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  child.stdout.on('data', c => out += c);
  const exit = await new Promise((resolve, reject) => { child.on('error', reject); child.on('close', resolve); });
  return { out, exit, ...current };
}
async function measure(profile) {
  const sized = await launch(profile, 'json');
  const result = JSON.parse(sized.out), first = sized.requests[0];
  if (!first || sized.errors.length || result.total_cost_usd !== 0 || !result.is_error) throw new Error(profile.name + ': no rejected first request (' + sized.errors.join('; ') + ')');
  const size = { system: bytes(first.system), tools: bytes(first.tools), messages: bytes(first.messages) };
  // Folder paths are the only text expected to differ from Study 6's run, so count where they appear.
  const sent = JSON.stringify([first.system, first.messages]);
  const mentions = dir => dir ? [dir, dir.replaceAll('\\', '/')].reduce((n, form) => n + sent.split(JSON.stringify(form).slice(1, -1)).length - 1, 0) : 0;
  const paths = { project: mentions(path.join(ROOT, 'project')), harness: mentions(profile.harness), home: mentions(profile.home) };
  const events = (await launch(profile, 'stream-json')).out.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const init = events.find(e => e.type === 'system' && e.subtype === 'init') || {};
  const context = JSON.parse((await launch(profile, 'json', '/context')).out);
  const block = String(context.result || '').split('### Estimated usage by category')[1]?.split('\n### ')[0] || '';
  return { name: profile.name, revision: profile.revision || null, bytes: { ...size, total: size.system + size.tools + size.messages }, pathMentions: paths,
    toolsSha256: sha256(JSON.stringify(first.tools)), toolsCount: first.tools.length, model: first.model, rejectedRequests: sized.requests.length,
    startup: { skills: init.skills?.length ?? null, slashCommands: init.slash_commands?.length ?? null, agents: init.agents?.length ?? null, tools: init.tools?.length ?? null,
      plugins: (init.plugins || []).map(p => p.name + '@' + (p.version || '?')), outputStyle: init.output_style ?? null, queueSkill: (init.skills || []).includes('experiment-queue'),
      hooks: events.filter(e => e.type === 'system' && e.subtype === 'hook_response').map(e => ({ event: e.hook_event, exit: e.exit_code, outcome: e.outcome })) },
    contextEstimate: Object.fromEntries(Array.from(block.matchAll(/^\| ([^|]+) \| ([.\dkm]+) \| [\d.%]+ \|$/gm), m => [m[1].trim(), m[2]])) };
}
/** What the candidate keeps from deployed, byte for byte. */
function retained(deployed, candidate) {
  const same = rel => sha256(fs.readFileSync(path.join(deployed.home, rel))) === sha256(fs.readFileSync(path.join(candidate.home, rel)));
  const hooks = p => JSON.stringify(JSON.parse(fs.readFileSync(path.join(p.home, '.claude', 'settings.json'), 'utf8')).hooks).replaceAll(p.harness.replaceAll('\\', '/'), '<harness>').replaceAll(p.harness.replaceAll('\\', '\\\\'), '<harness>');
  const instructions = p => fs.readFileSync(path.join(p.home, '.claude', 'CLAUDE.md'), 'utf8').replaceAll(p.harness.replaceAll('\\', '/').replace(/^[a-z]/, c => c.toUpperCase()), '<harness>');
  const s = JSON.parse(fs.readFileSync(path.join(candidate.home, '.claude', 'settings.json'), 'utf8'));
  return { instructions: instructions(deployed) === instructions(candidate), outputStyle: same('.claude/output-styles/plain-language.md'), taskCli: same('.claude/task-system/task.js'),
    queueSkill: same('.claude/skills/experiment-queue/SKILL.md'), hooks: hooks(deployed) === hooks(candidate), hiddenNames: Object.values(s.skillOverrides || {}).filter(v => v === 'user-invocable-only').length,
    customAgentsInHome: fs.existsSync(path.join(candidate.home, '.claude', 'agents')) };
}

async function main() {
  const revision = process.argv[2];
  if (!revision) throw new Error('usage: node follow-up/study-007/profiles.cjs <candidate revision>');
  const head = git('rev-parse', '--short', revision).stdout.trim();
  const ecc = spawnSync('git', ['-C', ECC.dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const manifest = JSON.parse(fs.readFileSync(path.join(ECC.dir, '.claude-plugin', 'plugin.json'), 'utf8'));
  if (ecc !== ECC.commit || manifest.version !== ECC.version) throw new Error('ECC at ' + ECC.dir + ' is ' + ecc + ' v' + manifest.version + ', not ' + ECC.commit);
  fs.rmSync(ROOT, { recursive: true, force: true });
  const profiles = [emptyHome('stock'), harnessHome('deployed', '3677d38'), harnessHome('candidate', head), { ...emptyHome('ecc'), plugin: ECC.dir }];
  profiles.forEach(settle);
  await new Promise((resolve, reject) => { service.once('error', reject); service.listen(0, '127.0.0.1', resolve); });
  const rows = [];
  try {
    for (const p of [...profiles, profiles[1]]) { rows.push(await measure(p)); console.log(JSON.stringify({ name: rows.at(-1).name, ...rows.at(-1).bytes })); }
  } finally { service.close(); }
  const [stock, deployed, candidate, eccRow, repeat] = rows;
  const receipt = {
    unit: 'UTF-8 bytes of the serialized system, tools and messages arrays in the first request; HTTP headers and other fields excluded',
    cli: spawnSync(study.BIN, ['--version'], { encoding: 'utf8' }).stdout.trim(), cliSha256: sha256(fs.readFileSync(study.BIN)), model: study.MODEL, effort: study.EFFORT,
    ecc: { ...ECC, name: manifest.name, hooksEnabled: 'plugin default' }, results: rows.slice(0, 4),
    checks: { toolsIdentical: new Set(rows.map(r => r.toolsSha256)).size === 1, deployedRepeat: repeat.bytes.total === deployed.bytes.total,
      driftFromStudy6: { stock: stock.bytes.total - STUDY6.stock, deployed: deployed.bytes.total - STUDY6.deployed, candidateVsSmaller: candidate.bytes.total - STUDY6.smaller },
      candidateVsStock: candidate.bytes.total - stock.bytes.total, candidateVsDeployed: candidate.bytes.total - deployed.bytes.total, eccVsStock: eccRow.bytes.total - stock.bytes.total,
      retained: retained(profiles[1], profiles[2]) },
  };
  const out = path.join(__dirname, 'results', 'profiles.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt.checks, null, 2));
}
main().catch(e => { console.error(e.stack || e.message); process.exitCode = 1; });
