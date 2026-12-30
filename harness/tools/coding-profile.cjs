'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { isRetiredCommands } = require('./skill-visibility.cjs');
const { catalogDir, removeLink } = require('./skill-catalogs.cjs');
const { isHarnessFile, mergeHooks } = require('./install-ownership.cjs');

const root = path.resolve(__dirname, '..');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function writeNew(file, content) {
  if (fs.existsSync(file)) {
    if (!fs.readFileSync(file).equals(Buffer.from(content))) throw new Error('Existing file differs: ' + file);
    return;
  }
  fs.writeFileSync(file, content, { flag: 'wx' });
}

function seed(source, target) {
  if (fs.existsSync(source) && !fs.existsSync(target)) fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}

// A file from an earlier harness copy is replaced, with a copy kept in `profile`. Any other that differs is the owner's and stops the install.
function linkFile(source, target, profile) {
  const expected = fs.statSync(source);
  const existing = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!existing) return fs.linkSync(source, target);
  if (existing.dev === expected.dev && existing.ino === expected.ino) return;
  if (!existing.isFile() || !fs.readFileSync(target).equals(fs.readFileSync(source))) {
    if (!existing.isFile() || !isHarnessFile(target)) throw new Error('Existing file differs: ' + target);
    fs.copyFileSync(target, path.join(fs.mkdtempSync(path.join(profile, 'upgrade-backup-')), path.basename(target)));
  }
  const next = target + '.harness-link';
  fs.rmSync(next, { force: true });
  fs.linkSync(source, next);
  try { fs.renameSync(next, target); } finally { if (fs.existsSync(next)) fs.unlinkSync(next); }
}

// A skills link may be switched from the full folder to the assistant's catalogue (`replaceable`); any other
// link, and any real folder, that differs is the owner's and stops the install.
function junction(source, target, replaceable = false) {
  const existing = fs.lstatSync(target, { throwIfNoEntry: false });
  if (existing) {
    const same = () => { try { return fs.realpathSync(target) === fs.realpathSync(source); } catch { return false; } };
    // A link to nothing was ours: the harness folder it named has been moved or renamed.
    if (!existing.isSymbolicLink() || (!same() && !replaceable && fs.existsSync(target))) throw new Error('Existing directory differs: ' + target);
    if (same()) return;
    try { fs.unlinkSync(target); } catch { fs.rmdirSync(target); }
  }
  fs.symlinkSync(source, target, 'junction');
}

/** The settings' own hooks, with every earlier harness hook replaced by this copy's. */
function withHooks(settings, harness) {
  return { ...settings, hooks: mergeHooks(settings.hooks, readJson(path.join(harness, 'generated', 'claude-hooks.json')).hooks) };
}

// `overrides` are install.cjs --env values; ECC_TASK_FLOW replaces the launcher's 'lean', the others are added.
function terminalLauncher(provider, variable, overrides = {}) {
  const extra = Object.entries(overrides).filter(([key]) => key !== 'ECC_TASK_FLOW');
  const quote = value => "'" + String(value).replace(/'/g, "''") + "'";
  return `$previousHome = $env:${variable}
$previousFlow = $env:ECC_TASK_FLOW
${extra.map(([key]) => `$previous_${key} = $env:${key}\n`).join('')}try {
  $env:${variable} = Join-Path $PSScriptRoot '.${provider}'
  $env:ECC_TASK_FLOW = ${quote(overrides.ECC_TASK_FLOW || 'lean')}
${extra.map(([key, value]) => `  $env:${key} = ${quote(value)}\n`).join('')}  & ${provider} @args
} finally {
  $env:${variable} = $previousHome
  $env:ECC_TASK_FLOW = $previousFlow
${extra.map(([key]) => `  $env:${key} = $previous_${key}\n`).join('')}}
`;
}

// A launcher this installer wrote may be rewritten when the overrides change; any other file is the owner's.
function writeLauncher(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').startsWith('$previousHome = $env:')) fs.writeFileSync(file, content);
  else writeNew(file, content);
}

// `choices` come from install.cjs: providers (default both), skills ({ claude, codex } catalogue folders to link instead of
// harness/skills), envOverrides (written to harness-env.json for dispatch.cjs and into the launcher).
function prepare(home, profile, harness = root, choices = {}) {
  const { providers = ['claude', 'codex'], skills, envByProvider } = choices;
  // Both clients receive their home through the launcher, never through a user-wide environment variable.
  for (const [provider, variable, configFiles, instructions, generated] of [
    ['codex', 'CODEX_HOME', ['config.toml', 'auth.json'], 'AGENTS.md', 'INSTRUCTIONS.md'],
    ['claude', 'CLAUDE_CONFIG_DIR', ['.credentials.json'], 'CLAUDE.md', 'CLAUDE.md'],
  ].filter(([provider]) => providers.includes(provider))) {
    const original = path.join(home, '.' + provider), envOverrides = envByProvider?.[provider] || choices.envOverrides || {};
    const isolated = path.join(profile, '.' + provider);
    fs.mkdirSync(isolated, { recursive: true });
    for (const file of configFiles) seed(path.join(original, file), path.join(isolated, file));
    linkFile(path.join(harness, 'generated', generated), path.join(isolated, instructions), profile);
    writeLauncher(path.join(profile, provider + '-harness.ps1'), terminalLauncher(provider, variable, envOverrides));
    for (const dir of ['skills', 'scripts', 'task-system', 'output-styles']) {
      junction(dir === 'skills' && skills?.[provider] ? skills[provider] : path.join(harness, dir), path.join(isolated, dir), dir === 'skills');
    }
    if (provider === 'codex') {
      junction(path.join(harness, 'generated', 'codex-agents'), path.join(isolated, 'agents'));
      junction(path.join(harness, 'rules'), path.join(isolated, 'rules'));
      linkFile(path.join(harness, 'generated', 'codex-hooks.json'), path.join(isolated, 'hooks.json'), profile);
    } else if (fs.existsSync(path.join(isolated, 'settings.json'))) {
      const file = path.join(isolated, 'settings.json'), settings = readJson(file), next = withHooks(settings, harness);
      if (JSON.stringify(next.hooks) !== JSON.stringify(settings.hooks)) fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
    } else {
      const source = path.join(original, 'settings.json');
      const settings = withHooks(fs.existsSync(source) ? readJson(source) : {}, harness);
      writeNew(path.join(isolated, 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
    }
    const commands = path.join(isolated, 'commands');
    if (isRetiredCommands(commands)) removeLink(commands);
    if (choices.providers) writeEnvFile(path.join(isolated, 'harness-env.json'), envOverrides);
  }
  if (choices.providers) recordOptions(profile, choices);
}

/** The --env values one assistant in the profile was given. */
function envFile(profile, provider) {
  const file = path.join(profile, '.' + provider, 'harness-env.json');
  return fs.existsSync(file) ? readJson(file) : {};
}

function writeEnvFile(file, overrides) {
  if (Object.keys(overrides).length) fs.writeFileSync(file, JSON.stringify(overrides, null, 2) + '\n');
  else fs.rmSync(file, { force: true });
}

// install.cjs --env and --output-style for the Claude profile's settings.json, and a record of what was
// chosen so the next install can retire exactly what this one set. Nothing is written for a default install.
function recordOptions(profile, { providers, envOverrides = {}, outputStyle, withholdSynced = [] }) {
  const file = path.join(profile, 'harness-options.json');
  const previous = fs.existsSync(file) ? readJson(file) : null;
  const chosen = providers.length < 2 || withholdSynced.length || Object.keys(envOverrides).length || outputStyle !== undefined;
  if (!previous && !chosen) return;
  let styleSet = Boolean(previous?.outputStyleSet);
  const settingsFile = path.join(profile, '.claude', 'settings.json');
  if (providers.includes('claude') && fs.existsSync(settingsFile)) {
    const settings = readJson(settingsFile), before = JSON.stringify(settings);
    // A value changed by hand since is the owner's.
    const given = previous?.claudeEnv || previous?.envOverrides || {};
    const env = Object.fromEntries(Object.entries(settings.env || {}).filter(([key, value]) => !((previous?.env || []).includes(key) && value === given[key])));
    Object.assign(env, envOverrides);
    if (Object.keys(env).length) settings.env = env; else delete settings.env;
    if (outputStyle === 'none') {
      if (styleSet && settings.outputStyle === 'plain-language') delete settings.outputStyle;
      styleSet = false;
    } else if (outputStyle === 'plain-language' && !Object.hasOwn(settings, 'outputStyle')) {
      settings.outputStyle = 'plain-language';
      styleSet = true;
    }
    if (JSON.stringify(settings) !== before) fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2) + '\n');
  }
  // An assistant left out of this run keeps its own values.
  const installed = ['claude', 'codex'].filter(name => providers.includes(name) || fs.existsSync(path.join(profile, '.' + name)));
  const kept = installed.filter(name => !providers.includes(name)).map(name => envFile(profile, name));
  fs.writeFileSync(file, JSON.stringify({ providers: installed, codexWithholdSynced: providers.includes('codex') ? withholdSynced : previous?.codexWithholdSynced || [], env: providers.includes('claude') ? Object.keys(envOverrides) : previous?.env || [], claudeEnv: providers.includes('claude') ? envOverrides : previous?.claudeEnv || previous?.envOverrides || {}, envOverrides: Object.assign({}, ...kept, envOverrides), outputStyleSet: styleSet, outputStyle: providers.includes('claude') ? outputStyle : previous?.outputStyle }, null, 2) + '\n');
}

function upgrade(home, profile, harness = root, choices = {}) {
  const { providers = ['claude', 'codex'] } = choices;
  const taskSystem = ['codex', 'claude'].map(provider => path.join(profile, '.' + provider, 'task-system')).find(file => fs.existsSync(file));
  if (!taskSystem || fs.realpathSync(taskSystem) === fs.realpathSync(path.join(harness, 'task-system'))) {
    prepare(home, profile, harness, choices);
    return null;
  }
  const previous = path.dirname(fs.realpathSync(taskSystem));
  let bindings = [];
  for (const provider of ['codex', 'claude'].filter(name => providers.includes(name))) {
    for (const dir of ['skills', 'scripts', 'task-system', 'output-styles']) {
      bindings.push([path.join(profile, '.' + provider, dir), path.join(previous, dir)]);
    }
  }
  if (providers.includes('codex')) {
    bindings.push([path.join(profile, '.codex', 'agents'), path.join(previous, 'generated', 'codex-agents')]);
    bindings.push([path.join(profile, '.codex', 'rules'), path.join(previous, 'rules')]);
  }
  for (const [provider, target, source] of [
    ['codex', 'AGENTS.md', 'INSTRUCTIONS.md'], ['codex', 'hooks.json', 'codex-hooks.json'], ['claude', 'CLAUDE.md', 'CLAUDE.md'],
  ].filter(([provider]) => providers.includes(provider))) bindings.push([path.join(profile, '.' + provider, target), path.join(previous, 'generated', source)]);
  const inCatalog = target => { try { return fs.realpathSync(target).toLowerCase().startsWith(path.join(profile, 'harness-skill-catalog').toLowerCase()); } catch { return false; } };
  bindings = bindings.filter(([target]) => fs.lstatSync(target, { throwIfNoEntry: false }) && !inCatalog(target));
  for (const [target, source] of bindings) {
    const current = fs.lstatSync(target), expected = fs.statSync(source);
    const linked = current.isSymbolicLink() ? fs.realpathSync(target) === fs.realpathSync(source) : current.dev === expected.dev && current.ino === expected.ino;
    if (!linked) throw new Error('Profile binding differs: ' + target);
  }
  const settingsPath = path.join(profile, '.claude', 'settings.json');
  const claude = providers.includes('claude') && fs.existsSync(settingsPath);
  const backup = fs.mkdtempSync(path.join(profile, 'upgrade-backup-'));
  const oldSettings = claude ? fs.readFileSync(settingsPath) : null;
  const moved = [];
  try {
    for (const [target] of bindings) {
      const saved = path.join(backup, path.relative(profile, target));
      fs.mkdirSync(path.dirname(saved), { recursive: true });
      fs.renameSync(target, saved);
      moved.push([target, saved]);
    }
    prepare(home, profile, harness, choices);
  } catch (error) {
    if (claude) fs.writeFileSync(settingsPath, oldSettings);
    for (const [target, saved] of moved.reverse()) {
      if (fs.lstatSync(target, { throwIfNoEntry: false })) fs.unlinkSync(target);
      fs.renameSync(saved, target);
    }
    throw error;
  }
  if (claude) fs.writeFileSync(path.join(backup, 'claude-settings.json'), oldSettings);
  return backup;
}

function ideConfig(config, profile, codexAdapter, claudeAdapter) {
  const agents = { ...config.agent_servers };
  for (const [name, entry, provider, variable] of [
    ['Codex (Harness)', codexAdapter, 'codex', 'CODEX_HOME'],
    ['Claude Code (Harness)', claudeAdapter, 'claude', 'CLAUDE_CONFIG_DIR'],
  ]) {
    if (!path.isAbsolute(entry) || !fs.statSync(entry).isFile()) throw new Error('Adapter must be an absolute file path: ' + entry);
    const definition = {
      command: process.execPath,
      args: [entry],
      env: { [variable]: path.join(profile, '.' + provider), ECC_TASK_FLOW: 'lean' },
      use_idea_mcp: true,
    };
    // An entry with the same env is an earlier harness registration, such as one pointing at an IDE's versioned adapter folder.
    if (agents[name] && JSON.stringify(agents[name].env) !== JSON.stringify(definition.env)) {
      throw new Error('Existing ACP agent differs: ' + name);
    }
    agents[name] = definition;
  }
  return { ...config, agent_servers: agents };
}

// IDE updates delete their versioned acp-agents folders, so the adapters live in the profile instead.
// Running this script again updates them to the latest release.
function installAdapters(profile) {
  const folder = path.join(profile, 'acp');
  const packages = ['@agentclientprotocol/codex-acp', '@agentclientprotocol/claude-agent-acp'];
  fs.mkdirSync(folder, { recursive: true });
  const command = 'npm install --no-audit --no-fund --prefix ' + JSON.stringify(folder) + ' ' + packages.map(name => name + '@latest').join(' ');
  if (spawnSync(command, { shell: true, stdio: 'inherit' }).status !== 0) throw new Error('npm install failed in ' + folder);
  return packages.map(name => path.join(folder, 'node_modules', name, 'dist', 'index.js'));
}

// Codex skips a user hook until config.toml holds the hash its app server reports for it.
// A changed hook gets a new hash, so the old entry is replaced rather than added to.
function trustedConfig(text, hooks) {
  const headers = hooks.map(hook => "[hooks.state.'" + hook.key + "']");
  const lines = text.split(/\r?\n/);
  const kept = lines.filter((line, i) => !headers.includes(line) && !(headers.includes(lines[i - 1]) && line.startsWith('trusted_hash')));
  const added = hooks.map((hook, i) => '\n' + headers[i] + '\ntrusted_hash = ' + JSON.stringify(hook.currentHash) + '\n');
  return kept.join('\n').replace(/\n*$/, '\n') + added.join('');
}

function profileHooks(codex, codexHome) {
  return new Promise((resolve, reject) => {
    const child = spawn(JSON.stringify(codex) + ' app-server', { shell: true, env: { ...process.env, CODEX_HOME: codexHome }, windowsHide: true });
    const own = path.join(codexHome, 'hooks.json').toLowerCase();
    let buffer = '';
    const send = message => child.stdin.write(JSON.stringify(message) + '\n');
    const timer = setTimeout(() => { child.kill(); reject(new Error('codex app-server did not answer hooks/list')); }, 60000);
    child.on('error', reject);
    child.stdout.on('data', chunk => {
      buffer += chunk;
      for (let at; (at = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(at + 1)) {
        const message = JSON.parse(buffer.slice(0, at));
        if (message.id === 1) { send({ method: 'initialized' }); send({ id: 2, method: 'hooks/list', params: { cwds: [codexHome] } }); }
        if (message.id !== 2) continue;
        clearTimeout(timer);
        child.stdin.end();
        child.kill();
        if (message.error) return reject(new Error('hooks/list: ' + JSON.stringify(message.error)));
        return resolve(message.result.data.flatMap(entry => entry.hooks).filter(hook => hook.sourcePath.toLowerCase() === own));
      }
    });
    send({ id: 1, method: 'initialize', params: { clientInfo: { name: 'coding-profile', version: '1' } } });
  });
}

/** What install.cjs chose for this profile, so that running this script afterwards keeps it. */
function recorded(profile) {
  const skills = Object.fromEntries(['claude', 'codex'].map(name => [name, catalogDir(profile, name)]).filter(([, folder]) => fs.existsSync(folder)));
  return { skills, envByProvider: { claude: envFile(profile, 'claude'), codex: envFile(profile, 'codex') } };
}

async function main() {
  const home = os.homedir();
  const profile = path.join(home, '.agents', 'coding-harness');
  const [codexAdapter, claudeAdapter] = installAdapters(profile);
  const acp = path.join(home, '.jetbrains', 'acp.json');
  const previous = fs.existsSync(acp) ? fs.readFileSync(acp) : undefined;
  const config = ideConfig(previous ? readJson(acp) : {}, profile, codexAdapter, claudeAdapter);
  prepare(home, profile, root, recorded(profile));
  const codexHome = path.join(profile, '.codex');
  const hooks = await profileHooks(path.join(profile, 'acp', 'node_modules', '.bin', 'codex'), codexHome);
  if (hooks.length === 0) throw new Error('Codex reported no hooks from ' + path.join(codexHome, 'hooks.json'));
  const toml = path.join(codexHome, 'config.toml');
  fs.writeFileSync(toml, trustedConfig(fs.existsSync(toml) ? fs.readFileSync(toml, 'utf8') : '', hooks));
  process.stdout.write('Trusted ' + hooks.length + ' Codex hooks in ' + toml + '\n');
  const next = JSON.stringify(config, null, 2) + '\n';
  if (previous?.equals(Buffer.from(next))) return;
  fs.mkdirSync(path.dirname(acp), { recursive: true });
  if (previous) writeNew(path.join(profile, 'acp-before-' + Date.now() + '.json'), previous);
  fs.writeFileSync(acp, next);
  process.stdout.write('Registered both coding agents in ' + acp + '\n');
}

module.exports = { prepare, upgrade, recorded, ideConfig, trustedConfig, profileHooks };
if (require.main === module) main().catch(error => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
