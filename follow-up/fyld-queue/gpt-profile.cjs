'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { PINS } = require('./decision.cjs');
const { sha } = require('./fixture.cjs');
const { Client } = require('./gpt-rpc.cjs');
const { usesSuperpowers, usesVariant } = require('./gpt-variant.cjs');

const project = path.resolve(__dirname, '../..');
const adapter = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-009/four-profile.cjs'));
const MODEL = 'gpt-6-luna', EFFORT = 'high', pluginId = 'superpowers@fyld-benchmark';
const archiveSha = 'e043fe85a450b9ffeb48dea552b081215e2a8654195b173aa4f6622645fdac8e';
const common = ['--enable', 'prefer_mxc', '--disable', 'apps', '--disable', 'remote_plugin', '--disable', 'multi_agent',
  '-c', 'agents.enabled=false', '-c', 'web_search="disabled"', '-c', 'windows.sandbox="elevated"', '-c', 'allow_login_shell=false'];
const norm = value => path.resolve(value).replaceAll('\\', '/');
const inside = (dir, file) => norm(file).toLowerCase().startsWith(norm(dir).toLowerCase() + '/');

function location() {
  const file = process.env.FYLD_GPT_PROFILE;
  const parent = path.join(process.env.LOCALAPPDATA, 'FyldBenchmarks');
  if (!file || !inside(parent, file) || path.basename(file) !== 'profile') throw new Error('Set FYLD_GPT_PROFILE to the dedicated FyldBenchmarks profile');
  const profile = fs.realpathSync(file), root = path.dirname(profile);
  if (!inside(parent, profile)) throw new Error('Benchmark profile resolves outside its dedicated folder');
  const plugin = path.join(profile, 'plugins/cache/fyld-benchmark/superpowers', PINS.superpowersVersion);
  return { profile, root, plugin, candidate: path.join(root, 'inputs/snapshot/harness'), template: path.join(root, 'candidate-home') };
}

function environment(l) {
  const env = { ...process.env, CODEX_HOME: l.profile, USERPROFILE: l.root, HOME: l.root };
  for (const key of Object.keys(env)) if (/^(CLAUDE_|ANTHROPIC_|CODEX_(THREAD|SESSION)_ID|HARNESS_LANE|OPENAI_API_KEY)/i.test(key)) delete env[key];
  return env;
}

async function prepare(l) {
  const tar = path.join(process.env.SystemRoot, 'System32/tar.exe');
  const archive = path.join('C:/tmp/h6/copies', 'superpowers-22f0b46.zip');
  if (sha(fs.readFileSync(archive)) !== archiveSha) throw new Error('Superpowers release checksum failed');
  const extracted = fs.mkdtempSync(path.join(l.root, 'release-'));
  execFileSync(tar, ['-xf', archive, '-C', extracted], { windowsHide: true });
  for (const rel of ['skills', '.codex-plugin']) {
    const expected = adapter.treeManifest(path.join(extracted, rel));
    if (adapter.treeManifest(path.join(l.plugin, rel)).filesSha256 !== expected.filesSha256) throw new Error('Installed plugin differs in ' + rel);
  }
  const tree = execFileSync('git', ['-C', project, 'rev-parse', PINS.candidate + ':harness'], { encoding: 'utf8' }).trim();
  if (tree !== PINS.harnessTree) throw new Error('Candidate tree checksum failed');
  const candidate = adapter.archiveCandidate(project, PINS.candidate, path.dirname(l.candidate), tar);
  fs.mkdirSync(l.template, { recursive: true });
  execFileSync(process.execPath, [path.join(candidate.root, 'tools/install.cjs'), l.template, path.join(l.root, 'installation.json')],
    { env: { ...environment(l), USERPROFILE: l.template, HOME: l.template }, windowsHide: true });
  const excludedUserSkills = await configureSkills(l);
  return { model: MODEL, effort: EFFORT, pins: PINS, archiveSha, excludedUserSkills,
    codex: execFileSync('codex', ['--version'], { encoding: 'utf8', windowsHide: true }).trim() };
}

async function configureSkills(l) {
  const c = new Client(common, { cwd: l.root, env: environment(l) });
  try {
    await c.initialize();
    const list = (await c.call('skills/list', { cwds: [l.root] })).data[0].skills;
    const external = list.filter(s => s.scope === 'user' && !inside(l.plugin, s.path) && !inside(l.candidate, s.path));
    await c.call('config/value/write', { keyPath: 'skills.config', value: external.map(s => ({ path: s.path, enabled: false })), mergeStrategy: 'replace' });
    return external.length;
  } finally { await c.close(); }
}

// Node preserves the installed CLI path inside the Windows sandbox. Its relative imports need these two pinned siblings.
function candidateCliLayout(l) {
  for (const name of ['checks', 'core']) {
    const target = path.join(l.template, '.claude', name), source = path.join(l.candidate, name);
    if (!fs.lstatSync(target, { throwIfNoEntry: false })) fs.symlinkSync(source, target, 'junction');
    if (fs.realpathSync(target) !== fs.realpathSync(source)) throw new Error('Unexpected benchmark CLI dependency ' + name);
  }
}

// Only these two benchmark-owned files switch with the arm. Stock readers start after the working roles close.
function instructions(l, candidate) {
  if (candidate) candidateCliLayout(l);
  for (const [name, source] of [['AGENTS.md', 'generated/INSTRUCTIONS.md'], ['hooks.json', 'generated/codex-hooks.json']]) {
    const target = path.join(l.profile, name), pinned = fs.readFileSync(path.join(l.candidate, source));
    if (fs.existsSync(target) && !pinned.equals(fs.readFileSync(target))) throw new Error('Unexpected benchmark profile file ' + name);
    if (candidate) fs.writeFileSync(target, pinned);
    else if (fs.existsSync(target)) fs.unlinkSync(target);
  }
}

function permissions(cwd, l, arm, writable = true) {
  const files = { ':minimal': 'read', [norm(cwd)]: writable ? 'write' : 'read',
    [norm(path.dirname(process.execPath))]: 'read', [norm(path.join(process.env.ProgramFiles, 'Git'))]: 'read' };
  if (writable) files[norm(path.join(cwd, '.git'))] = 'write';
  if (usesSuperpowers(arm) || (l.four && arm === 'candidate')) files[norm(l.plugin)] = 'read';
  if (l.four && hasFyld(arm)) {
    files[norm(l.four[arm].harness)] = 'read'; files[norm(l.four[arm].home)] = 'read';
  } else if (arm === 'candidate') { files[norm(l.candidate)] = 'read'; files[norm(l.template)] = 'read'; }
  else if (arm.startsWith('hybrid')) {
    const harness = usesVariant(arm) ? l.variant : l.candidate;
    for (const rel of ['task-system', 'checks', 'core', 'scripts/lib']) files[norm(path.join(harness, rel))] = 'read';
  }
  return { filesystem: files, network: { enabled: false } };
}

const hasFyld = arm => arm === 'candidate' || arm === 'deployed';

function switchInstructions(l, arm) {
  if (l.four) require('./gpt-four-way-profile.cjs').activate(l, arm);
  else instructions(l, arm === 'candidate');
}

function options(l, cwd, arm, identity, writable, research = false) {
  const sp = usesSuperpowers(arm);
  const permissionsTable = permissions(cwd, l, arm, writable);
  const identityModule = norm(path.join(__dirname, 'gpt-research-identity.cjs'));
  const nativeIdentity = research || Boolean(l.four);
  if (nativeIdentity) permissionsTable.filesystem[identityModule] = 'read';
  const entries = Object.entries(permissionsTable.filesystem).map(([file, mode]) => JSON.stringify(file) + '=' + JSON.stringify(mode));
  const args = [...common, '-c', 'plugins."' + pluginId + '".enabled=' + sp, '-c', 'model_reasoning_effort="' + EFFORT + '"',
    '-c', 'permissions.fyld={filesystem={' + entries.join(',') + '},network={enabled=false}}', '-c', 'default_permissions="fyld"'];
  if (!sp) args.push('--disable', 'plugins');
  const env = environment(l);
  const shellHome = l.four && hasFyld(arm) ? l.four[arm].home : arm === 'candidate' ? l.template : l.root;
  if (l.four && hasFyld(arm)) Object.assign(env, { HOME: shellHome, USERPROFILE: shellHome });
  const nodeOptions = '--preserve-symlinks --preserve-symlinks-main' + (nativeIdentity ? ' --require="' + identityModule + '"' : '');
  const vars = { HOME: shellHome, USERPROFILE: shellHome, ...(!nativeIdentity && { CODEX_SESSION_ID: identity, CLAUDE_CODE_SESSION_ID: identity }),
    NODE_OPTIONS: nodeOptions, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', GIT_TERMINAL_PROMPT: '0' };
  args.push('-c', 'shell_environment_policy.set={' + Object.entries(vars).map(([k, v]) => k + '=' + JSON.stringify(v)).join(',') + '}');
  return { args, spawn: { cwd, env } };
}

module.exports = { Client, MODEL, EFFORT, candidateCliLayout, common, configureSkills, environment, hasFyld, inside, instructions, location, options, permissions, pluginId, prepare, switchInstructions };
