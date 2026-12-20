'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const { managedSkillLinks } = require('./skill-catalogs.cjs');

// Codex also discovers user skills from the operating-system account on Windows, even with a dedicated HOME.
function sharedFyld(file) {
  for (let dir = file; path.dirname(dir) !== dir; dir = path.dirname(dir)) {
    if (path.basename(dir) === 'skills' && fs.existsSync(path.join(dir, '../core/policy.json')) &&
        fs.existsSync(path.join(dir, '../tools/dispatch.cjs')) && fs.existsSync(path.join(dir, '../task-system/task.js'))) return true;
  }
  return false;
}

async function withServer(home, configHome, action) {
  const child = spawn('codex', ['app-server', '--listen', 'stdio://'], { cwd: home, windowsHide: true,
    env: { ...process.env, CODEX_HOME: configHome, HOME: home, USERPROFILE: home }, stdio: ['pipe', 'pipe', 'ignore'] });
  const response = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const stopped = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', resolve); });
  let id = 0;
  const write = value => child.stdin.write(JSON.stringify(value) + '\n');
  child.stdin.on('error', () => {}); // Spawn and termination errors are reported through stopped.
  async function call(method, params) {
    write({ id: ++id, method, params });
    while (true) {
      const line = await response.next();
      if (line.done) { await stopped; throw new Error('Codex closed before ' + method); }
      const msg = JSON.parse(line.value);
      if (msg.id !== id || msg.method) continue;
      if (msg.error) throw new Error(method + ': ' + msg.error.message);
      return msg.result;
    }
  }
  const timer = setTimeout(() => child.kill(), 30000);
  try {
    // Attach to process failure as soon as it can occur, including when Codex is absent from PATH.
    return await Promise.race([stopped.then(() => { throw new Error('Codex closed during profile setup'); }), (async () => {
      await call('initialize', { clientInfo: { name: 'fyld_installer', version: '1' }, capabilities: { experimentalApi: true } });
      write({ method: 'initialized' });
      return action(call);
    })()]);
  } finally {
    child.stdin.end();
    try { await stopped; } finally { clearTimeout(timer); }
  }
}

function writeSkills(call, configHome, value) {
  return call('config/value/write', { keyPath: 'skills.config', value, mergeStrategy: 'replace', filePath: path.join(configHome, 'config.toml') });
}

// Retire only the false entries our last install added. An explicit preference belongs to its owner.
function mergeSkills(current, hidden, previous) {
  const keep = current.filter(entry => !previous.includes(entry.path) || entry.enabled !== false);
  const preferences = new Set(keep.map(entry => entry.path));
  const owned = hidden.filter(file => !preferences.has(file));
  return { owned, value: [...keep, ...owned.map(file => ({ path: file, enabled: false }))] };
}

function entry(file) {
  return '\n[[skills.config]]\npath = ' + JSON.stringify(file) + '\nenabled = false\n';
}

// `catalogLink` is the skills folder Codex reads: ~/.agents/skills system-wide, the profile's .codex/skills when isolated.
async function installerConfig(home, config, listed, previous, sourceSkills = path.join(home, '.agents', 'skills'), exclude = [],
  catalogLink = path.join(home, '.agents', 'skills')) {
  const skillRoot = fs.realpathSync(sourceSkills);
  const selected = new Set(listed.map(name => path.join(skillRoot, name, 'SKILL.md')));
  const roots = new Set([skillRoot]);
  const catalog = fs.realpathSync(catalogLink);
  const local = new Map(managedSkillLinks(catalog));
  // Windows also discovers skills in the account's real home during a scratch install.
  for (const folder of ['.codex', '.agents']) {
    const userSkills = path.join(os.userInfo().homedir, folder, 'skills');
    if (!fs.existsSync(userSkills)) continue;
    const accountCatalog = fs.realpathSync(userSkills);
    if (accountCatalog === catalog) continue;
    if (sharedFyld(accountCatalog)) roots.add(accountCatalog);
    for (const [name, source] of managedSkillLinks(accountCatalog)) {
      if (!name.startsWith('.') && local.get(name) !== source) roots.add(source);
    }
  }
  const files = new Set();
  for (const dir of roots) {
    for (const item of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (item.name !== 'SKILL.md') continue;
      const file = fs.realpathSync(path.join(item.parentPath, item.name));
      // An excluded skill is not linked, so Codex never finds it and needs no entry.
      // Synced skills are not the harness's: Claude's folder holds them and Codex's visibility is decided there.
      const top = path.relative(dir, file).split(path.sep)[0];
      if (dir === skillRoot && (exclude.includes(top) || top === 'synced')) continue;
      if (!selected.has(file) && !path.relative(dir, file).split(path.sep).some(part => part.startsWith('.'))) files.add(file);
    }
  }
  const hidden = [...files].sort();
  let clean = config;
  for (const file of previous) clean = clean.replace(entry(file), '');
  if (!/^\s*\[*\s*(?:skills|"skills"|'skills')\s*[.=\]]/m.test(clean)) {
    return { text: clean + hidden.map(entry).join(''), owned: hidden };
  }

  // The native TOML writer understands both inline arrays and table arrays. Keep its databases out of the install home.
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-config-'));
  const target = path.join(scratch, 'config.toml');
  try {
    fs.writeFileSync(target, clean);
    return await withServer(home, scratch, async call => {
      const current = (await call('config/read', {})).config?.skills?.config || [];
      const next = mergeSkills(current, hidden, previous);
      if (JSON.stringify(next.value) !== JSON.stringify(current)) await writeSkills(call, scratch, next.value);
      return { text: fs.readFileSync(target, 'utf8'), owned: next.owned };
    });
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

module.exports = { withServer, installerConfig, mergeSkills };
