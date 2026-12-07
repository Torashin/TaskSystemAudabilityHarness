'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { checkout, project, digest, git, json, lib, stage, install, deployedSha } = require('./drivers/materials.cjs');
const { inputs, relativePin } = require('./drivers/pin.cjs');
const { withServer } = require('../../harness/tools/install-skill-config.cjs');

function cleanSource(base, revision) {
  const repo = path.join(base, 'checkout');
  const run = (...args) => execFileSync('git', args, { encoding: 'utf8', windowsHide: true }).trim();
  run('clone', '-q', '--shared', '--no-checkout', '--', checkout, repo);
  // This historical command is stored as CRLF despite its tracked LF attribute.
  // Compare its raw Git blob in the scratch clone so a fresh checkout can be verified.
  const legacy = 'harness/commands/plan.md';
  fs.writeFileSync(path.join(repo, '.git/info/attributes'), legacy + ' -text !eol\n', { flag: 'wx' });
  run('-C', repo, 'sparse-checkout', 'set', 'harness', 'follow-up/unification/drivers', 'follow-up/fyld-queue/path-guard');
  run('-C', repo, 'checkout', '-q', '--detach', revision);
  assert.equal(run('-C', repo, 'rev-parse', 'HEAD'), revision);
  assert.equal(run('-C', repo, 'hash-object', '--no-filters', legacy), run('-C', repo, 'rev-parse', 'HEAD:' + legacy));
  assert.equal(run('-C', repo, 'status', '--porcelain'), '', 'Reference checkout must be clean');
  return require(path.join(repo, 'follow-up/unification/drivers/pin.cjs')).inputs();
}

function instruction(file) {
  return { instructionBytes: fs.statSync(file).size, instructionSha256: digest(file) };
}

function claudeStartup(home) {
  const dir = path.join(home, '.claude'), settings = json(path.join(dir, 'settings.json'));
  const names = new Set(), seen = new Set();
  function add(file, name) {
    const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(fs.readFileSync(file, 'utf8'))?.[1] || '';
    if (!['off', 'user-invocable-only'].includes(settings.skillOverrides?.[name]) && !/^disable-model-invocation:\s*true\s*$/m.test(header)) names.add(name);
  }
  function walk(folder) {
    const dir = fs.realpathSync(folder);
    if (seen.has(dir)) return;
    seen.add(dir);
    const skill = path.join(dir, 'SKILL.md');
    if (fs.existsSync(skill)) return add(skill, path.basename(dir));
    for (const child of fs.readdirSync(dir)) {
      const item = path.join(dir, child);
      if (!child.startsWith('.') && fs.statSync(item).isDirectory()) walk(item);
    }
  }
  walk(path.join(dir, 'skills'));
  const commands = path.join(dir, 'commands');
  for (const file of fs.readdirSync(commands).filter(f => f.endsWith('.md'))) add(path.join(commands, file), path.basename(file, '.md'));
  const hooks = Object.entries(settings.hooks).flatMap(([name, groups]) => groups.flatMap(group => group.hooks.map(() => name))).sort();
  return { ...instruction(path.join(dir, 'CLAUDE.md')), enabledSkills: names.size, skills: [...names].sort(), hooks };
}

async function codexStartup(home, neutral, harness) {
  const dir = path.join(home, '.codex');
  return withServer(home, dir, async call => {
    const list = (await call('skills/list', { cwds: [neutral], forceReload: true })).data[0];
    const registrations = (await call('hooks/list', { cwds: [neutral] })).data[0];
    assert.deepEqual(list.errors, []);
    assert.deepEqual(registrations.errors, []);
    const enabled = list.skills.filter(skill => skill.enabled && skill.scope !== 'system');
    const root = harness && fs.realpathSync(harness);
    const fromInstall = root && enabled.filter(s => {
      const rel = path.relative(root, fs.realpathSync(s.path));
      return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
    }).length;
    return { ...instruction(path.join(dir, 'AGENTS.md')), enabledSkills: enabled.length,
      ...(root && { fromInstall, fromOtherSources: enabled.length - fromInstall }),
      skills: enabled.map(s => s.name).sort(), hooks: registrations.hooks.map(h => h.eventName).sort() };
  });
}

async function measure() {
  const target = path.join(checkout, relativePin);
  if (fs.existsSync(target)) throw Error('The retained pin exists. Use --check to verify it.');
  const commit = git('rev-parse', 'HEAD'), tree = git('rev-parse', commit + ':harness');
  const priorCommit = git('rev-parse', 'f7cc183'), priorTree = git('rev-parse', priorCommit + ':harness');
  const binary = json(path.join(project, 'kept-data/2026-12-04-runtime.json'));
  assert.equal(digest(path.join(binary.source, 'codex.exe')), binary.files['codex.exe']);
  process.env.PATH = binary.source + path.delimiter + process.env.PATH;
  const ctx = lib('benchmark').runtime(), profile = require(path.join(ctx.e2e, 'profile.cjs'));
  const base = fs.mkdtempSync(path.join(profile.ROOT, 'unified-pin-')), neutral = path.join(base, 'project');
  fs.mkdirSync(neutral);
  const sha256 = cleanSource(base, commit);
  assert.deepEqual(inputs(), sha256, 'Qualification files differ from the clean commit');
  const startup = {};
  for (const [index, arm] of ['deployed', 'earlier', 'candidate'].entries()) {
    startup[arm] = {};
    for (const [column, provider] of ['claude', 'codex'].entries()) {
      const dir = path.join(base, 's' + index + column), source = path.join(dir, 'src');
      fs.mkdirSync(dir);
      if (arm !== 'deployed') fs.mkdirSync(source);
      const harness = stage(arm, arm === 'deployed' ? source : path.join(source, 'harness'), arm === 'earlier' ? priorTree : tree);
      const { home } = profile.makeProfile('stock', dir);
      if (arm === 'earlier' && provider === 'codex') {
        const env = profile.cleanEnv({ ...profile.isolatedEnv(home), CODEX_HOME: path.join(home, '.codex'), PATH: process.env.PATH });
        execFileSync(process.execPath, [path.join(harness, 'tools/install-codex-lean.cjs'), '--home', home, '--without-superpowers'], { env, cwd: harness, windowsHide: true });
      } else install(harness, home, arm, profile);
      const result = provider === 'codex' ? await codexStartup(home, neutral) : claudeStartup(home);
      startup[arm][provider] = result;
      console.log(arm, provider, result.instructionBytes, 'instruction bytes,', result.enabledSkills, 'enabled skills,', result.hooks.length, 'registered hooks');
    }
  }
  for (const result of Object.values(startup.candidate)) {
    assert.deepEqual(result.skills, ['experiment-queue']);
    assert.equal(result.hooks.length, 4);
  }
  assert.equal(startup.candidate.claude.instructionBytes, startup.candidate.codex.instructionBytes);
  const pin = { commit, tree, priorCommit, priorTree, deployedArchiveSha256: deployedSha, measuredAt: new Date().toISOString(),
    method: 'Six fresh homes in equal-length paths, Superpowers off, no machine notes. Claude lists installed skills and commands allowed by its settings and frontmatter. Codex reports enabled non-system skills and hooks through the native app server. Instruction bytes are the installed primary file for each assistant. No inference.', startup, sha256 };
  fs.writeFileSync(target, JSON.stringify(pin, null, 2) + '\n', { flag: 'wx' });
  console.log(relativePin, digest(target));
}

async function sources(base) {
  const pin = json(path.join(checkout, relativePin));
  const binary = json(path.join(project, 'kept-data/2026-12-04-runtime.json'));
  assert.equal(digest(path.join(binary.source, 'codex.exe')), binary.files['codex.exe']);
  process.env.PATH = binary.source + path.delimiter + process.env.PATH;
  for (const [i, arm] of ['deployed', 'earlier', 'candidate'].entries()) {
    const dir = path.join(base, 's' + i + '1');
    const info = await codexStartup(path.join(dir, 'home'), path.join(base, 'project'), path.join(dir, 'src/harness'));
    assert.deepEqual(info.skills, pin.startup[arm].codex.skills);
    assert.equal(info.instructionSha256, pin.startup[arm].codex.instructionSha256);
    console.log(arm, info.fromInstall, 'from this install,', info.fromOtherSources, 'from other sources,', new Set(info.skills).size, 'distinct names');
  }
}

if (process.argv[2] === '--codex-sources') {
  sources(path.resolve(process.argv[3])).catch(e => { console.error(e.message); process.exitCode = 1; });
} else if (process.argv[2] === '--check') {
  const pin = require('./drivers/pin.cjs').verify();
  console.log('Verified qualification pin', pin.commit);
} else measure().catch(e => { console.error(e.message); process.exitCode = 1; });
