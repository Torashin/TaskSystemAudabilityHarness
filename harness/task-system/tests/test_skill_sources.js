'use strict';
// Skills by source: each assistant has its own catalogue, the claude.ai synced skills live in Claude's
// catalogue and Codex shares them, and the wizard groups skills by source. Every install goes into a scratch
// home from a scratch copy of the harness that holds fake synced skills (bucket1/alpha, beta, gamma) and a
// fake Codex .system; HOME and USERPROFILE point at scratch, so the real home and harness are never touched.
// Run: node --test task-system/tests/test_skill_sources.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-sources-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
let count = 0;
const folder = name => path.join(DIR, name + '-' + ++count);
const real = file => fs.realpathSync(file);
const skill = (dir, name) => { fs.mkdirSync(path.join(dir, name), { recursive: true }); fs.writeFileSync(path.join(dir, name, 'SKILL.md'), `---\nname: ${name}\ndescription: The ${name} skill.\n---\nBody.\n`); };

/** A copy of the harness that holds synced skills and a Codex .system, as the owner's installed folder does. */
function harnessCopy() {
  const copy = folder('harness');
  fs.cpSync(path.resolve(__dirname, '..', '..'), copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
  for (const name of ['alpha', 'beta', 'gamma']) skill(path.join(copy, 'skills/synced/bucket1'), name);
  fs.writeFileSync(path.join(copy, 'skills/synced/bucket1/manifest.json'), '{}');
  skill(path.join(copy, 'skills/.system'), 'builtin-a');
  return copy;
}
const HARNESS = harnessCopy();
const run = (copy, tool, args, home) => spawnSync(process.execPath, [path.join(copy, 'tools', tool), ...args], { input: '', env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
const ok = result => { assert.equal(result.status, 0, result.stdout + result.stderr); return result; };
/** A home whose Claude and Codex skills links reach the harness folder, as an install from before this change leaves them. */
function oldHome(copy) {
  const home = folder('home');
  for (const provider of ['.claude', '.codex']) {
    fs.mkdirSync(path.join(home, provider), { recursive: true });
    fs.symlinkSync(path.join(copy, 'skills'), path.join(home, provider, 'skills'), 'junction');
  }
  return home;
}
const catalog = (home, provider) => path.join(home, '.agents/harness-skill-catalog', provider);
const has = (...parts) => fs.existsSync(path.join(...parts));
const isReal = file => fs.lstatSync(file).isDirectory();

test('system-wide: each assistant has its own catalogue and the old synced skills move into Claude\'s', () => {
  const copy = harnessCopy(), home = oldHome(copy);
  const result = ok(run(copy, 'install.cjs', ['--home', home, path.join(DIR, 'rec1.json')], home));
  const backup = JSON.parse(result.stdout).backup;
  assert.notEqual(real(catalog(home, 'claude')), real(catalog(home, 'codex')));
  for (const [folderName, provider] of [['.claude', 'claude'], ['.codex', 'codex'], ['.agents', 'codex']]) assert.equal(real(path.join(home, folderName, 'skills')), real(catalog(home, provider)));
  assert.ok(isReal(path.join(catalog(home, 'claude'), 'synced')), 'Claude\'s synced folder is real');
  for (const name of ['alpha', 'beta', 'gamma']) assert.ok(has(catalog(home, 'claude'), 'synced/bucket1', name, 'SKILL.md'), name);
  assert.equal(fs.existsSync(path.join(copy, 'skills/synced')), false, 'the harness folder no longer holds them');
  for (const name of ['alpha', 'beta', 'gamma']) assert.ok(has(backup, 'synced-skills/bucket1', name, 'SKILL.md'), 'backup copy of ' + name);
  assert.ok(has(catalog(home, 'codex'), '.system/builtin-a/SKILL.md'), 'Codex keeps its built-ins');
  assert.equal(fs.existsSync(path.join(catalog(home, 'claude'), '.system')), false, 'and Claude does not get them');
  assert.ok(has(catalog(home, 'claude'), 'experiment-queue/SKILL.md') && has(catalog(home, 'codex'), 'experiment-queue/SKILL.md'));
});

test('default: Codex sees every synced skill, including one the Claude app adds later', () => {
  const copy = harnessCopy(), home = oldHome(copy);
  ok(run(copy, 'install.cjs', ['--home', home, path.join(DIR, 'rec2.json')], home));
  const codexSynced = path.join(home, '.codex/skills/synced');
  assert.equal(fs.lstatSync(codexSynced).isSymbolicLink(), true, 'one link to Claude\'s whole folder');
  for (const name of ['alpha', 'beta', 'gamma']) assert.ok(has(codexSynced, 'bucket1', name, 'SKILL.md'), name);
  skill(path.join(home, '.claude/skills/synced/bucket1'), 'delta');
  skill(path.join(home, '.claude/skills/synced/bucket2'), 'epsilon');
  assert.ok(has(codexSynced, 'bucket1/delta/SKILL.md') && has(home, '.agents/skills/synced/bucket2/epsilon/SKILL.md'));
});

test('withholding one: Codex loses it and keeps the rest, Claude keeps all; bad names and non-Codex installs are refused', () => {
  const copy = harnessCopy(), home = oldHome(copy), record = path.join(DIR, 'rec3.json');
  const bad = run(copy, 'install.cjs', ['--home', home, record, '--codex-withhold-synced', 'nope'], home);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unknown --codex-withhold-synced value: nope. Allowed: alpha, beta, gamma, all/);
  assert.match(run(copy, 'install.cjs', ['--home', home, record, '--providers', 'claude', '--codex-withhold-synced', 'beta'], home).stderr, /applies to Codex only/);
  ok(run(copy, 'install.cjs', ['--home', home, record, '--codex-withhold-synced', 'beta'], home));
  const codexSynced = path.join(home, '.codex/skills/synced');
  assert.equal(fs.lstatSync(codexSynced).isSymbolicLink(), false);
  assert.ok(has(codexSynced, 'bucket1/alpha/SKILL.md') && has(codexSynced, 'bucket1/gamma/SKILL.md'));
  assert.equal(has(codexSynced, 'bucket1/beta'), false);
  for (const name of ['alpha', 'beta', 'gamma']) assert.ok(has(home, '.claude/skills/synced/bucket1', name, 'SKILL.md'), 'Claude keeps ' + name);
  assert.deepEqual(JSON.parse(fs.readFileSync(record, 'utf8')).codexWithholdSynced, ['beta']);
  ok(run(copy, 'install.cjs', ['--home', home, record, '--codex-withhold-synced', 'all'], home));
  assert.equal(has(codexSynced, 'bucket1'), false);
  assert.deepEqual(JSON.parse(fs.readFileSync(record, 'utf8')).codexWithholdSynced, ['alpha', 'beta', 'gamma']);
  ok(run(copy, 'install.cjs', ['--home', home, record], home));
  assert.equal(fs.lstatSync(codexSynced).isSymbolicLink(), true, 'a plain reinstall shares everything again');
  assert.deepEqual(JSON.parse(fs.readFileSync(record, 'utf8')).codexWithholdSynced, []);
});

test('reinstall keeps synced skills in place and uninstall loses none', () => {
  const copy = harnessCopy(), home = oldHome(copy), record = path.join(DIR, 'rec4.json');
  ok(run(copy, 'install.cjs', ['--home', home, record], home));
  skill(path.join(home, '.claude/skills/synced/bucket1'), 'delta');
  const marker = path.join(catalog(home, 'claude'), 'synced/bucket1/alpha/marker.txt');
  fs.writeFileSync(marker, 'same folder');
  ok(run(copy, 'install.cjs', ['--home', home, record, '--exclude-skills', 'api-design'], home));
  assert.equal(fs.readFileSync(marker, 'utf8'), 'same folder');
  assert.ok(has(home, '.claude/skills/synced/bucket1/delta/SKILL.md'));
  const removed = ok(run(copy, 'uninstall.cjs', [home, record], home));
  const saved = JSON.parse(removed.stdout).saved;
  for (const name of ['alpha', 'beta', 'gamma', 'delta']) {
    assert.ok(has(saved, '.agents/harness-skill-catalog/claude/synced/bucket1', name, 'SKILL.md'), name + ' stays in the uninstall backup');
    assert.ok(has(home, '.claude/skills/synced/bucket1', name, 'SKILL.md'), name + ' is back where the restored link points');
  }
  assert.ok(has(copy, 'skills/synced/bucket1/alpha/SKILL.md'), 'the restored link reaches the harness folder again, as before');
});

test('a real synced folder from an earlier non-harness setup moves in with a copy in the backup', () => {
  const copy = harnessCopy(), home = folder('home-real');
  skill(path.join(home, '.claude/skills/synced/bucketX'), 'mine');
  skill(path.join(home, '.claude/skills'), 'own-skill');
  const result = ok(run(copy, 'install.cjs', ['--home', home, path.join(DIR, 'rec5.json')], home));
  const backup = JSON.parse(result.stdout).backup;
  assert.ok(has(catalog(home, 'claude'), 'synced/bucketX/mine/SKILL.md'));
  assert.ok(has(backup, 'synced-skills/bucketX/mine/SKILL.md'));
  assert.ok(has(backup, '.claude/skills/own-skill/SKILL.md'), 'the rest of the old folder is backed up as before');
  assert.ok(has(copy, 'skills/synced/bucket1/alpha/SKILL.md'), 'a harness folder the home never used is left alone');
  assert.ok(has(home, '.codex/skills/synced/bucketX/mine/SKILL.md'));
});

test('isolated: separate catalogues in the profile, synced moved out of the harness, and uninstall keeps them', () => {
  const copy = harnessCopy(), home = folder('home-iso'), profile = path.join(home, '.agents/coding-harness');
  fs.mkdirSync(path.join(profile, '.claude'), { recursive: true });
  fs.symlinkSync(path.join(copy, 'skills'), path.join(profile, '.claude/skills'), 'junction');
  ok(run(copy, 'install.cjs', ['--isolated', '--home', home, '--codex-withhold-synced', 'gamma'], home));
  assert.equal(real(path.join(profile, '.claude/skills')), real(path.join(profile, 'harness-skill-catalog/claude')));
  assert.equal(real(path.join(profile, '.codex/skills')), real(path.join(profile, 'harness-skill-catalog/codex')));
  assert.ok(isReal(path.join(profile, 'harness-skill-catalog/claude/synced')));
  assert.equal(fs.existsSync(path.join(copy, 'skills/synced')), false);
  assert.ok(has(profile, '.claude/skills/synced/bucket1/gamma/SKILL.md'));
  assert.ok(has(profile, '.codex/skills/synced/bucket1/alpha/SKILL.md'));
  assert.equal(has(profile, '.codex/skills/synced/bucket1/gamma'), false);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(profile, 'harness-options.json'), 'utf8')).codexWithholdSynced, ['gamma']);
  ok(run(copy, 'install.cjs', ['--isolated', '--home', home], home));
  assert.ok(has(profile, '.claude/skills/synced/bucket1/gamma/SKILL.md'), 'a reinstall keeps them');
  const removed = ok(run(copy, 'uninstall-profile.cjs', [home], home));
  assert.ok(has(JSON.parse(removed.stdout).movedTo, 'harness-skill-catalog/claude/synced/bucket1/alpha/SKILL.md'), 'the synced skills go with the profile');
});

test('the harness parity check does not depend on harness/skills/synced', () => {
  const scratch = folder('parity');
  fs.mkdirSync(scratch);
  require('./installed-parity.cjs').checkFresh(HARNESS, scratch, false);
});

// ---- wizard ----
const WIZARD_HOME = folder('wizard-home');
fs.mkdirSync(path.join(WIZARD_HOME, '.agents/harness-backups/2026-01-01T00-00-00-000Z/.codex/skills/old-skill'), { recursive: true });
fs.writeFileSync(path.join(WIZARD_HOME, '.agents/harness-backups/2026-01-01T00-00-00-000Z/.codex/skills/old-skill/SKILL.md'), 'old');
const wizardWith = lines => spawnSync(process.execPath, [path.join(HARNESS, 'tools/wizard.cjs'), '--dry-run'], { input: lines.join('\n') + '\n', env: { ...process.env, HOME: WIZARD_HOME, USERPROFILE: WIZARD_HOME }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
const command = result => (/^Dry run, not run: (.*)$/m.exec(result.stdout) || [])[1];

test('wizard: the skills step lists each source and which assistant gets it', () => {
  const result = wizardWith(['', '', '', '', '1']);
  assert.match(result.stdout, / {2}1\. Harness skills — Claude Code and Codex — \d+ of \d+/);
  assert.match(result.stdout, / {2}2\. Your claude\.ai skills — Claude Code always; Codex: 3 of 3 shared/);
  assert.match(result.stdout, /Codex built-in skills — Codex only — 1, always on/);
  assert.match(result.stdout, /Superpowers — Claude Code and Codex — set in Settings/);
  assert.match(result.stdout, /Skills from before the harness — in the backup at .*2026-01-01T00-00-00-000Z, not installed: old-skill/);
  assert.match(result.stdout, /Claude Code gets \d+ harness \+ 3 claude\.ai = \d+/);
  assert.match(result.stdout, /Codex gets \d+ harness \+ 3 claude\.ai \+ 1 built-in = \d+/);
  assert.equal(command(result), 'node tools/install.cjs');
});

test('wizard: untick a synced skill and the command withholds it; a, n and all', () => {
  const header = /These come from the Claude app\. Claude Code always has them; tick the ones Codex should also see\. New skills reach Codex automatically only while all are shared\./;
  const one = wizardWith(['', '', '2', '2', '', '', '', '1']);
  assert.match(one.stdout, header);
  assert.match(one.stdout, / {2}2\. \[ \] beta — The beta skill\./);
  assert.match(one.stdout, /Codex: 2 of 3 shared/);
  assert.equal(command(one), 'node tools/install.cjs --codex-withhold-synced beta');
  const some = wizardWith(['', '', '2', '1 3', '', '', '', '1']);
  assert.equal(command(some), 'node tools/install.cjs --codex-withhold-synced alpha,gamma');
  const none = wizardWith(['', '', '2', 'n', '', '', '', '1']);
  assert.equal(command(none), 'node tools/install.cjs --codex-withhold-synced all');
  const back = wizardWith(['', '', '2', 'n', 'a', '', '', '', '1']);
  assert.equal(command(back), 'node tools/install.cjs');
});

test('wizard: a Claude-only install hides the Codex lines, and a Codex-only install hides the claude.ai skills', () => {
  const claude = wizardWith(['', '2', '', '', '1']);
  assert.match(claude.stdout, /Harness skills — Claude Code only/);
  assert.match(claude.stdout, /Your claude\.ai skills — Claude Code only — 3, always on/);
  assert.doesNotMatch(claude.stdout, /Codex built-in|Codex gets|Codex: \d/);
  assert.equal(command(claude), 'node tools/install.cjs --providers claude');
  const codex = wizardWith(['', '3', '', '', '1']);
  assert.match(codex.stdout, /Codex built-in skills — Codex only/);
  assert.doesNotMatch(codex.stdout, /claude\.ai skills|Claude Code gets/);
  assert.equal(command(codex), 'node tools/install.cjs --providers codex');
});

test('wizard: with no synced skills it says none synced yet', () => {
  const empty = folder('wizard-empty');
  fs.mkdirSync(empty);
  const copy = path.join(DIR, 'harness-nosync');
  fs.cpSync(path.resolve(__dirname, '..', '..'), copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json|synced)$/.test(from) });
  const result = spawnSync(process.execPath, [path.join(copy, 'tools/wizard.cjs'), '--dry-run'], { input: '\n\n\n\n1\n', env: { ...process.env, HOME: empty, USERPROFILE: empty }, encoding: 'utf8', windowsHide: true });
  assert.match(result.stdout, /Your claude\.ai skills — none synced yet/);
});
