'use strict';
// What the wizard knows about installs that already exist: where they are, which harness folder they
// point to, their options, and whether tools/uninstall.cjs can undo them. Nothing here changes an install.
const fs = require('node:fs');
const path = require('node:path');
const A = require('./wizard-answers.cjs');
const { PROVIDERS } = require('./install-options.cjs');
const { planProfile } = require('./uninstall-profile.cjs');

const PROFILE = path.join('.agents', 'coding-harness');
const NAMES = { claude: 'Claude Code', codex: 'Codex' };

function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } }
const norm = file => process.platform === 'win32' ? path.resolve(file).toLowerCase() : path.resolve(file);
const same = (a, b) => Boolean(a && b && norm(a) === norm(b));
function real(file) { try { return fs.realpathSync(file); } catch { return null; } }

/** The harness folder that a home's or profile's task-system link points into, or null. */
function linkedHarness(base) {
  for (const provider of PROVIDERS) {
    const target = real(path.join(base, '.' + provider, 'task-system'));
    if (target) return path.dirname(target);
  }
  return null;
}

function make(root, kind, home, location, record, file, harness) {
  const options = { providers: PROVIDERS.filter(name => (record.providers || PROVIDERS).includes(name)), excludeSkills: record.excludeSkills || [], withholdSynced: record.codexWithholdSynced || [], envOverrides: record.envOverrides || {} };
  return { kind, home, location, recordFile: file, record, harness, here: same(real(root), harness && real(harness)), options };
}

function systemInstall(root, home) {
  const linked = linkedHarness(home);
  const candidates = [path.join(home, '.agents', 'harness-installation.json'), linked && path.join(linked, 'installation.json'), path.join(root, 'installation.json')];
  for (const file of candidates.filter(Boolean)) {
    const record = fs.existsSync(file) && readJson(file);
    if (record && typeof record.home === 'string' && same(record.home, home)) {
      return make(root, 'system', home, home, record, file, linked || (path.basename(file) === 'installation.json' ? path.dirname(file) : null));
    }
  }
  return null;
}

function isolatedInstall(root, home) {
  const profile = path.join(home, PROFILE);
  if (!PROVIDERS.some(name => fs.existsSync(path.join(profile, '.' + name)))) return null;
  return make(root, 'isolated', home, profile, readJson(path.join(profile, 'harness-options.json')) || {}, null, linkedHarness(profile));
}

/** The folders earlier wizard runs installed into as a custom home, saved in the real home's answers file. */
function customHomes(realHome) {
  const saved = readJson(path.join(realHome, A.ANSWERS_FILE));
  return Array.isArray(saved?.customHomes) ? saved.customHomes.filter(item => typeof item === 'string') : [];
}

/** Add or drop one custom home in the real home's answers file. A file that is not valid JSON is left alone. */
function updateCustomHomes(realHome, home, add) {
  const file = path.join(realHome, A.ANSWERS_FILE);
  const saved = fs.existsSync(file) ? readJson(file) : {};
  if (!saved) return;
  const rest = customHomes(realHome).filter(item => !same(item, home));
  saved.customHomes = add ? [...rest, path.resolve(home)] : rest;
  if (!saved.customHomes.length) delete saved.customHomes;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(saved, null, 2) + '\n');
}

/** Every install the wizard can see: the isolated profile and system-wide install of the real home, then saved custom homes. */
function findInstalls(root, realHome) {
  const found = [isolatedInstall(root, realHome), systemInstall(root, realHome)];
  for (const home of customHomes(realHome).map(item => path.resolve(item))) if (!same(home, realHome)) found.push(isolatedInstall(root, home), systemInstall(root, home));
  return found.filter(Boolean);
}

const providerText = install => install.options.providers.map(name => NAMES[name]).join(' and ');
function describe(install) {
  const kind = install.kind === 'isolated' ? 'Isolated profile' : 'System-wide in';
  const harness = install.harness ? (install.here ? 'this harness copy' : 'another harness copy, ' + install.harness) : 'harness links missing';
  const left = install.options.excludeSkills.length ? `, ${install.options.excludeSkills.length} left-out skill${install.options.excludeSkills.length === 1 ? '' : 's'}` : '';
  return `${kind} ${install.location} (${providerText(install)}; ${harness}${left})`;
}

function locationOf(install, realHome) {
  if (install.kind === 'isolated') return { where: 'isolated', home: same(install.home, realHome) ? '' : install.home };
  return same(install.home, realHome) ? { where: 'system', home: '' } : { where: 'custom', home: install.home };
}

/** The wizard answers that reproduce this install. The record is the truth; saved answers add only what it lacks. */
function answersFor(install, root, realHome) {
  const saved = readJson(path.join(install.home, A.ANSWERS_FILE)) || {};
  const env = { ...install.options.envOverrides }, hooks = env.ECC_DISABLED_HOOKS;
  delete env.ECC_DISABLED_HOOKS;
  return A.mergeAnswers(root, {
    ...locationOf(install, realHome), providers: install.options.providers, excluded: install.options.excludeSkills, withholdSynced: install.options.withholdSynced, env,
    disabledHooks: hooks ? hooks.split(',') : [], outputStyle: saved.outputStyle, superpowers: saved.superpowers, machineNotes: saved.machineNotes,
  });
}

/** Can tools/uninstall.cjs undo this install? ok with the arguments and a plain summary, or ok false with the reason. */
function uninstallPlan(install) {
  if (install.kind === 'isolated') {
    let plan;
    try { plan = planProfile(install.home); } catch (error) { return { ok: false, reason: 'Cannot uninstall ' + install.location + ': ' + error.message }; }
    const backups = path.join(install.home, '.agents', 'harness-backups');
    return {
      ok: true, tool: 'uninstall-profile', args: [install.home],
      lines: [
        `Uninstall the isolated coding profile ${install.location}.`,
        `  Moves:    the whole profile folder (sessions, memory, projects, credential copies) to a new folder ending in -coding-harness under ${backups}`,
        `  Removes:  ${plan.entries.length} IDE/assistant entries that point at it` + (plan.entries.length ? ` from ${plan.acp} (a copy is saved beside the moved folder)` : ''),
        '  Deletes:  nothing. To restore, move the folder back' + (plan.entries.length ? ' and copy the saved acp.json over the current one.' : '.'),
        '  Warning:  close running sessions that use the profile first; a locked file stops the move and nothing is changed.',
      ],
    };
  }
  const { record, recordFile, home } = install;
  if (record.restore && !fs.existsSync(record.restore)) {
    return { ok: false, reason: `Cannot uninstall ${home}: the record ${recordFile} names a backup that is missing (${record.restore}), so there is nothing to restore from. The wizard will not run uninstall.cjs without it.` };
  }
  const names = install.options.providers.map(name => '.' + name).join(' and ');
  const backups = path.join(home, '.agents', 'harness-backups');
  return {
    ok: true, tool: 'uninstall', args: [home, recordFile],
    lines: [
      `Uninstall the system-wide install in ${home} (record ${recordFile}).`,
      `  Removes:  the harness links and files in ${names}; a settings file or folder in use is moved aside, not deleted.`,
      `  Moves to: a new folder ending in -uninstall under ${backups}`,
      record.restore ? `  Restores: what the install replaced, from ${record.restore}` : '  Restores: from the first backup folder after the last uninstall (the record names none)',
      '  Deletes:  only the install record. The harness folder, about-me.md, harness-local.md and the other assistant\'s folder stay.',
    ],
  };
}

module.exports = { findInstalls, describe, answersFor, locationOf, uninstallPlan, updateCustomHomes, same };
