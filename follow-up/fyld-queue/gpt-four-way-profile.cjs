'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { sha } = require('./fixture.cjs');
const gp = require('./gpt-profile.cjs');
const { PINS } = require('./decision.cjs');

const project = path.resolve(__dirname, '../..');
const results = path.join(__dirname, 'four-way');
const archive = path.join(project, 'private/four-way-benchmark/deployed-65e02ddef55ade24.zip');
const archived = '4c539551ceb7c709212a677153a2c99e2912b0a7561852eee28e075640d60bb1';
const manifest = '65e02ddef55ade246473c471f31ffdf33da3b423bb0c6a5791246b323a1b8d8a';
const pluginArchive = 'e043fe85a450b9ffeb48dea552b081215e2a8654195b173aa4f6622645fdac8e';
const adapter = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-009/four-profile.cjs'));
const tar = path.join(process.env.SystemRoot, 'System32/tar.exe');
const forward = name => path.resolve(name).replaceAll('\\', '/');
function hashFile(name) {
  if (fs.statSync(name).size <= 2 ** 20) return sha(fs.readFileSync(name));
  const digest = createHash('sha256'), fd = fs.openSync(name, 'r'), chunk = Buffer.allocUnsafe(2 ** 20);
  try {
    let n;
    while ((n = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) digest.update(chunk.subarray(0, n));
    return digest.digest('hex');
  } finally { fs.closeSync(fd); }
}
const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const events = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Stop'];
const bindingFiles = ['AGENTS.md', 'hooks.json'];

function within(root, name) {
  if (!gp.inside(fs.realpathSync(root), fs.realpathSync(name))) throw new Error('Profile binding resolves outside its frozen source: ' + name);
  return name;
}

function hooksFor(input, harness) {
  const config = JSON.parse(input), list = Object.entries(config.hooks || {});
  if (list.length !== events.length) throw new Error('Expected four Codex hooks');
  const tool = within(harness, path.join(harness, 'tools/dispatch.cjs'));
  for (const [event, groups] of list) {
    const hook = groups[0]?.hooks?.[0];
    const match = /^node "([^"\r\n]+[\\/]tools[\\/]dispatch\.cjs)" codex (\w+)$/.exec(hook?.command || '');
    if (!events.includes(event) || groups.length !== 1 || groups[0].matcher !== '*' || groups[0].hooks.length !== 1 ||
        hook.type !== 'command' || !match || match[2] !== event) throw new Error('Unexpected frozen hook for ' + event);
    hook.command = 'node "' + forward(tool) + '" codex ' + event;
  }
  return JSON.stringify(config, null, 2) + '\n';
}

function isolatedHome(root, name) {
  const home = path.join(root, name, 'home');
  fs.mkdirSync(home, { recursive: true });
  within(root, home);
  return home;
}

function linkDirectory(target, source) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!fs.lstatSync(target, { throwIfNoEntry: false })) fs.symlinkSync(source, target, 'junction');
  if (fs.realpathSync(target) !== fs.realpathSync(source)) throw new Error('Unexpected binding at ' + target);
}

function saveBindings(root, name, harness, home, docs, hooks, skills) {
  const folder = path.join(root, name, 'bindings');
  fs.mkdirSync(folder, { recursive: true });
  for (const [i, value] of [docs, hooks].entries()) fs.writeFileSync(path.join(folder, bindingFiles[i]), value);
  return { harness, home, folder, skills: fs.realpathSync(skills), instructionsSha256: sha(docs), instructionBytes: Buffer.byteLength(docs), hooksSha256: sha(hooks),
    dispatcherSha256: hashFile(path.join(harness, 'tools/dispatch.cjs')) };
}

function deployed(root) {
  if (hashFile(archive) !== archived) throw new Error('The frozen deployed ZIP changed');
  const dest = path.join(root, 'deployed'), harness = path.join(dest, 'harness');
  // SessionStart renders machine paths and appends hook receipts. Keep the independently verified ZIP tree immutable.
  const frozen = path.join(dest, 'snapshot'), frozenHarness = path.join(frozen, 'harness');
  fs.mkdirSync(frozen, { recursive: true });
  const spec = path.join(frozen, 'benchmark-source-manifest.json');
  if (!fs.existsSync(spec)) execFileSync(tar, ['-xf', archive, '-C', frozen], { windowsHide: true });
  if (hashFile(spec) !== manifest) throw new Error('The deployed source manifest changed');
  const rows = Object.entries(read(spec));
  if (rows.length !== 1390 || rows.some(([name, digest]) => hashFile(within(frozenHarness, path.join(frozen, name))) !== digest) ||
      adapter.treeManifest(frozenHarness).files !== rows.length) throw new Error('The deployed source files differ from the ZIP');
  if (!fs.existsSync(harness)) fs.cpSync(frozenHarness, harness, { recursive: true });
  if (rows.some(([name, digest]) => !name.startsWith('harness/generated/') && hashFile(within(harness, path.join(dest, name))) !== digest)) throw new Error('Deployed executable source differs from its frozen copy');
  const home = isolatedHome(root, 'deployed');
  for (const name of ['task-system', 'scripts', 'checks', 'core']) linkDirectory(path.join(home, '.claude', name), path.join(harness, name));
  const skills = path.join(harness, 'skills');
  linkDirectory(path.join(home, '.agents/skills'), skills);
  const original = fs.readFileSync(path.join(frozenHarness, 'generated/INSTRUCTIONS.md'), 'utf8');
  const originalRoot = /^Installed from ([^;\r\n]+);/m.exec(original)?.[1];
  if (!originalRoot) throw new Error('Missing installed path in deployed instructions');
  const notes = /# Notes for this machine\r?\n\r?\nFrom ([^\r\n]+?\/harness-local\.md), which is not part of the harness\.\r?\n\r?\n([\s\S]+?)\r?\n\r?\n# Tool adapters/.exec(original);
  if (!notes) throw new Error('Frozen deployed machine notes are missing');
  const localNotes = path.join(home, '.agents/harness-local.md');
  fs.writeFileSync(localNotes, notes[2].replaceAll(originalRoot, forward(harness)) + '\n');
  const docs = original.replaceAll(originalRoot, forward(harness)).replace(notes[1], forward(localNotes));
  const hooks = hooksFor(fs.readFileSync(path.join(frozenHarness, 'generated/codex-hooks.json'), 'utf8'), harness);
  const skillHashes = Object.fromEntries(rows.filter(([n]) => n.startsWith('harness/skills/') && n.endsWith('/SKILL.md') && !n.slice('harness/skills/'.length).startsWith('.'))
    .map(([n, digest]) => [n.slice('harness/skills/'.length), digest]));
  const catalog = Object.fromEntries([...new Set(Object.keys(skillHashes).map(n => n.split('/')[0]))].map(n => [n, path.join(skills, n)]));
  return { ...saveBindings(root, 'deployed', harness, home, docs, hooks, skills), manifest, sourceManifest: spec, archiveSha256: archived, skillHashes, catalog };
}

function candidate(l, root, revision) {
  if (!adapter.fullCommit(revision)) throw new Error('Use the full commit of the candidate');
  const name = 'candidate-' + revision, dest = path.join(root, name, 'source');
  fs.mkdirSync(dest, { recursive: true });
  const source = adapter.archiveCandidate(project, revision, dest, tar), harness = source.root;
  const sourceManifest = path.join(root, name, 'tracked-manifest.json');
  fs.writeFileSync(sourceManifest, JSON.stringify(Object.fromEntries(source.rows)));
  if (fs.existsSync(path.join(harness, 'installation.json'))) throw new Error('Candidate contains a foreign installation record');
  const home = isolatedHome(root, name);
  execFileSync(process.execPath, [path.join(harness, 'tools/install-codex-lean.cjs'), '--home', home, '--superpowers', l.plugin],
    { env: { ...gp.environment(l), CODEX_HOME: path.join(home, '.codex'), USERPROFILE: home, HOME: home }, windowsHide: true });
  if (!adapter.treeMatches(harness, source)) throw new Error('Candidate installation changed a tracked source file');
  const docs = fs.readFileSync(path.join(home, '.codex/AGENTS.md'), 'utf8');
  const hooks = hooksFor(fs.readFileSync(path.join(home, '.codex/hooks.json'), 'utf8'), harness);
  const skillRoot = fs.realpathSync(path.join(home, '.agents/skills'));
  within(root, skillRoot);
  const sp = path.join(l.plugin, 'skills');
  const names = fs.readdirSync(sp).filter(n => fs.existsSync(path.join(sp, n, 'SKILL.md'))).sort();
  const expected = [...names, 'experiment-queue'].sort();
  if (JSON.stringify(fs.readdirSync(skillRoot).sort()) !== JSON.stringify(expected)) throw new Error('Unexpected candidate skill inventory');
  for (const n of names) if (fs.realpathSync(path.join(skillRoot, n)) !== fs.realpathSync(path.join(sp, n))) throw new Error('Candidate skill differs from release: ' + n);
  within(harness, path.join(skillRoot, 'experiment-queue/SKILL.md'));
  const nativeRoot = path.join(home, '.codex/skills');
  const catalog = Object.fromEntries(expected.map(n => {
    const source = fs.realpathSync(path.join(skillRoot, n));
    if (fs.realpathSync(path.join(nativeRoot, n)) !== source) throw new Error('Candidate user-scope installation missing ' + n);
    return [n, source];
  }));
  return { ...saveBindings(root, name, harness, home, docs, hooks, skillRoot), revision, sourceManifest, manifest: hashFile(sourceManifest),
    skillHashes: Object.fromEntries(expected.map(n => [n, hashFile(path.join(skillRoot, n, 'SKILL.md'))])), catalog,
    tree: execFileSync('git', ['-C', project, 'rev-parse', revision + ':harness'], { encoding: 'utf8', windowsHide: true }).trim() };
}

function pluginProof(l, root) {
  const release = 'C:/tmp/h6/copies/superpowers-22f0b46.zip';
  if (hashFile(release) !== pluginArchive) throw new Error('Superpowers archive differs from the pinned release');
  const dest = path.join(root, 'superpowers-release');
  fs.mkdirSync(dest, { recursive: true });
  execFileSync(tar, ['-xf', release, '-C', dest], { windowsHide: true });
  const parts = ['skills', '.codex-plugin'];
  const digests = Object.fromEntries(parts.map(key => [key, adapter.treeManifest(path.join(dest, key)).filesSha256]));
  for (const key of parts) if (adapter.treeManifest(path.join(l.plugin, key)).filesSha256 !== digests[key]) throw new Error('Installed Superpowers differs in ' + key);
  return { revision: PINS.superpowers, version: PINS.superpowersVersion, archiveSha256: pluginArchive, digests };
}

function stageDeployed(l) {
  const root = path.join(l.root, 'four-way'), descriptor = path.join(root, 'deployed-profile.json');
  fs.mkdirSync(root, { recursive: true });
  within(l.root, root);
  const profile = deployed(root);
  fs.writeFileSync(descriptor, JSON.stringify(profile, null, 2) + '\n');
  l.four = { deployed: profile };
  return profile;
}

async function prepare(l, revision) {
  const root = path.join(l.root, 'four-way');
  fs.mkdirSync(root, { recursive: true });
  within(l.root, root);
  const pinFile = path.join(results, 'profiles.json');
  if (fs.existsSync(pinFile)) {
    const pin = read(pinFile);
    if (pin.candidate.revision !== revision) throw new Error('Four-way campaign already pins ' + pin.candidate.revision);
    return load(l);
  }
  const superpowers = pluginProof(l, root);
  const pin = { deployed: deployed(root), candidate: candidate(l, root, revision), superpowers };
  const settings = require('./gpt-four-way-skills.cjs');
  pin.fundedSkillSetting = await settings.withHome(l, l.root, l.profile, settings.readSkillSetting);
  Object.assign(pin.candidate, await settings.verifyProduct(l, pin.candidate));
  pin.candidate.configSha256 = hashFile(path.join(pin.candidate.home, '.codex/config.toml'));
  fs.mkdirSync(results, { recursive: true });
  fs.writeFileSync(pinFile, JSON.stringify(pin, null, 2) + '\n', { flag: 'wx' });
  return load(l);
}

function load(l) {
  const pin = read(path.join(results, 'profiles.json')), root = path.join(l.root, 'four-way');
  for (const name of ['deployed', 'candidate']) {
    const p = pin[name];
    for (const dir of [p.harness, p.home, p.folder, p.skills]) within(root, dir);
    if (hashFile(within(root, p.sourceManifest)) !== p.manifest) throw new Error('Changed source manifest for ' + name);
    for (let [rel, digest] of Object.entries(read(p.sourceManifest))) {
      if (name === 'deployed') {
        if (rel.startsWith('harness/generated/')) continue;
        rel = rel.slice('harness/'.length);
      }
      if (hashFile(within(p.harness, path.join(p.harness, rel))) !== digest) throw new Error('Frozen ' + name + ' source changed: ' + rel);
    }
    if (hashFile(path.join(p.folder, 'AGENTS.md')) !== p.instructionsSha256 || hashFile(path.join(p.folder, 'hooks.json')) !== p.hooksSha256 ||
        hashFile(within(p.harness, path.join(p.harness, 'tools/dispatch.cjs'))) !== p.dispatcherSha256) throw new Error('Staged ' + name + ' bindings changed');
  }
  for (const [rel, expected] of Object.entries(pin.superpowers.digests)) {
    if (adapter.treeManifest(path.join(l.plugin, rel)).filesSha256 !== expected) throw new Error('Frozen Superpowers source changed: ' + rel);
  }
  if (hashFile(path.join(pin.candidate.home, '.codex/config.toml')) !== pin.candidate.configSha256) throw new Error('Installed candidate skill configuration changed');
  l.four = pin;
  return pin;
}

function catalogBindings(l, selected) {
  const dest = path.join(l.profile, 'skills'), registries = [l.four.deployed?.catalog || {}, l.four.candidate?.catalog || {}];
  const names = new Set(registries.flatMap(r => Object.keys(r)));
  if (!names.size) return;
  fs.mkdirSync(dest, { recursive: true });
  within(l.profile, dest);
  for (const name of names) {
    if (path.basename(name) !== name || name.startsWith('.')) throw new Error('Invalid user-skill directory name');
    const target = path.join(dest, name), existing = fs.lstatSync(target, { throwIfNoEntry: false });
    const wanted = selected?.catalog?.[name], known = registries.map(r => r[name]).filter(Boolean);
    if (existing) {
      const actual = fs.realpathSync(target);
      if (!existing.isSymbolicLink() || !known.includes(actual)) {
        if (wanted) throw new Error('An unrelated user skill occupies the benchmark binding ' + target);
        continue;
      }
      if (wanted === actual) continue;
      fs.unlinkSync(target);
    }
    if (wanted) linkDirectory(target, wanted);
  }
}

function activate(l, arm) {
  const selected = ['candidate', 'deployed'].includes(arm) ? l.four[arm] : null;
  for (const [i, name] of bindingFiles.entries()) {
    const file = path.join(l.profile, name), key = i ? 'hooksSha256' : 'instructionsSha256';
    const previous = fs.lstatSync(file, { throwIfNoEntry: false });
    if (previous && (!previous.isFile() || previous.nlink !== 1 || ![l.four.candidate?.[key], l.four.deployed?.[key]].includes(hashFile(file)))) {
      throw new Error('Unrecognized existing benchmark profile file ' + name);
    }
    if (!selected && previous) fs.unlinkSync(file);
    if (selected && (!previous || hashFile(file) !== selected[key])) fs.copyFileSync(path.join(selected.folder, name), file);
  }
  catalogBindings(l, selected);
}

module.exports = { activate, catalogBindings, events, hashFile, hooksFor, load, manifest, prepare, results, stageDeployed };
