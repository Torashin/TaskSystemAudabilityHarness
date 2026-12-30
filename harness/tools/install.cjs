'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { root, render, POLICY } = require('./render.cjs');
const { envKeysOf, retireEnv, installVersion } = require('./install-version.cjs');
const { parseInstallArgs, PROVIDERS, HELP, USAGE } = require('./install-options.cjs');
let parsed;
try { parsed = parseInstallArgs(process.argv.slice(2), root); } catch (error) { console.error(error.message + '\n' + USAGE); process.exit(1); }
if (parsed.help) { console.log(HELP); process.exit(0); }
const { options, positional, providers, withholdSynced, envOverrides, outputStyle } = parsed;
const wants = name => providers.includes(name);
const { installCatalogs } = require('./install-skills.cjs');
const visibility = require('./skill-visibility.cjs');
const journals = require('./install-journal.cjs');
const { isHarnessFile, isHarnessHook, mergeHooks, profileHome, markProfileHome } = require('./install-ownership.cjs');
const version = options.version;
if (options.skills !== undefined || options['exclude-skills'] !== undefined) console.error('--skills and --exclude-skills are ignored: every install now has the same five harness skills.');
const givenHome = options.home || positional.shift();
const home = path.resolve(givenHome || require('node:os').homedir());
const primaryRecord = path.join(root, 'installation.json');
const sameFolder = (a, b) => !path.relative(path.resolve(a), path.resolve(b));
// The home whose notes are in generated/: the one this copy is installed for, or has an isolated profile in.
let primaryHome;
try { primaryHome = journals.readRecord(primaryRecord)?.home || profileHome(root); } catch (error) { console.error(error.message); process.exit(1); }
if (options.isolated) {
  if (positional.length) { console.error('Isolated installation does not accept an installation record.'); process.exit(1); }
  const profile = path.join(home, '.agents', 'coding-harness');
  // Both installs link the same generated instructions, which hold one person's notes.
  if (primaryHome && !sameFolder(primaryHome, home)) { console.error('This harness copy is installed for ' + primaryHome + '. Use another copy of it for a profile in ' + home + '.'); process.exit(1); }
  markProfileHome(root, home);
  render(home);
  const catalogs = installCatalogs({
    base: profile, source: path.join(root, 'skills'), providers, withhold: withholdSynced,
    previous: { claudeSkills: [path.join(profile, '.claude', 'skills')], codexSkills: [path.join(profile, '.codex', 'skills'), path.join(home, '.codex', 'skills')] },
    backupDir: path.join(home, '.agents', 'harness-backups', new Date().toISOString().replace(/[:.]/g, '-') + '-synced-skills'),
  });
  const choices = { providers, skills: { claude: catalogs.claude, codex: catalogs.codex }, envOverrides, outputStyle, withholdSynced };
  let backup;
  try { backup = require('./coding-profile.cjs').upgrade(home, profile, root, choices); } catch (error) { catalogs.undo(); throw error; }
  const chosen = providers.length < 2 || withholdSynced.length || Object.keys(envOverrides).length || outputStyle;
  profileVisibility(profile).then(() => {
    console.log(JSON.stringify({ installed: root, profile, mode: 'isolated', backup, ...(chosen && { providers, withholdSynced, env: envOverrides }) }));
  }, error => { console.error(error.message); process.exitCode = 1; });
  return;
}
// Clears what an earlier install hid in the profile and hides other harness copies' skills from Codex. The record
// names the Codex entries this install set, so the next one retires only those.
async function profileVisibility(profile) {
  const record = path.join(profile, 'harness-skill-visibility.json');
  const previous = fs.existsSync(record) ? JSON.parse(fs.readFileSync(record, 'utf8')) : {};
  // An assistant left out of this install keeps its entry; each part is recorded as soon as its file is written.
  const next = { ...previous };
  const save = () => fs.writeFileSync(record, JSON.stringify(next, null, 2) + '\n');
  if (wants('claude') && previous.claude) {
    const file = path.join(profile, '.claude', 'settings.json');
    const settings = JSON.parse(fs.readFileSync(file, 'utf8'));
    visibility.retireOverrides(settings, previous.claude);
    fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
    delete next.claude;
    save();
  }
  if (wants('codex')) {
    const file = path.join(profile, '.codex', 'config.toml');
    const config = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    const result = await require('./install-skill-config.cjs').installerConfig(home, config, previous.codex || [],
      path.join(root, 'skills'), path.join(profile, '.codex', 'skills'));
    fs.writeFileSync(file, result.text);
    next.codex = result.owned;
    save();
  }
}
// A home becomes this copy's own when the copy has none yet, unless it was given with --home or already has its own record.
const homeRecord = path.join(home, '.agents/harness-installation.json');
const dedicated = primaryHome ? !sameFolder(primaryHome, home) : Boolean(options.home) || fs.existsSync(homeRecord);
const installationFile = positional[0] || (dedicated ? homeRecord : primaryRecord);
if (dedicated && !path.relative(primaryRecord, installationFile)) {
  console.error('A dedicated home needs its own installation record.');
  process.exit(1);
}
/** Finish or undo whatever the last install or uninstall left half done. */
function settle() {
  journals.settle(installationFile);
  const record = journals.readRecord(installationFile);
  if (!record?.uninstalling && !record?.unfinished) return;
  console.error('The last ' + (record.uninstalling ? 'uninstall was cut off, so it is finished first.' : 'install was cut off, so what it did is undone first.'));
  const undone = spawnSync(process.execPath, [path.join(__dirname, 'uninstall.cjs'), record.home, installationFile], { encoding: 'utf8' });
  if (undone.status !== 0) throw new Error('That failed, so nothing was installed: ' + undone.stderr);
}
if (version) {
  try { settle(); } catch (error) { console.error(error.message); process.exit(1); }
  process.exit(installVersion({ root, tag: version, home, installationFile, spawnSync }));
}
const backup = path.join(home, '.agents', 'harness-backups', new Date().toISOString().replace(/[:.]/g, '-'));
let journal = null, catalogs = null, beforeCatalogs = 0, updating = false;
// What an update moved aside that the harness had not put there. uninstall.cjs gives it back.
const movedAside = {};
const relativeTo = target => path.relative(home, target).replace(/\\/g, '/');
const instructionSnapshots = new Map();
// Snapshot independent bytes BEFORE render, which can write through installed hardlinks.
function snapshotInstructions() {
  const live = !dedicated && fs.existsSync(primaryRecord) ? JSON.parse(fs.readFileSync(primaryRecord, 'utf8')).instructions || [] : [];
  for (const target of new Set([...live, path.join(home, '.claude', 'CLAUDE.md'), path.join(home, '.codex', 'AGENTS.md'), path.join(home, '.claude', 'AGENTS.md')])) {
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) continue;
    const relative = path.relative(home, target);
    const outside = relative.startsWith('..') || path.isAbsolute(relative);
    const saved = path.join(backup, outside ? '.external-instructions/' + instructionSnapshots.size : relative);
    fs.mkdirSync(path.dirname(saved), { recursive: true });
    if (updating && !outside && !isHarnessFile(target)) movedAside[relativeTo(target)] = backup;
    fs.copyFileSync(target, saved);
    journal.note('written', target, saved);
    instructionSnapshots.set(target, saved);
  }
}
function preserve(target) {
  if (!fs.lstatSync(target, { throwIfNoEntry: false })) { journal.note('created', target); return; }
  const relative = path.relative(home, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Backup target outside home');
  const snapshot = instructionSnapshots.has(target), dest = path.join(backup, snapshot ? '.bindings' : '', relative);
  // An instruction file was looked at before render, which can write through it.
  if (updating && !snapshot && !isHarnessFile(target)) movedAside[relativeTo(target)] = backup;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  journal.note('moved', target, dest);
  fs.renameSync(target, dest);
}
function link(target, source, directory) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target) && fs.realpathSync(target).toLowerCase() === fs.realpathSync(source).toLowerCase()) return;
  preserve(target);
  if (directory) fs.symlinkSync(source, target, 'junction');
  else fs.linkSync(source, target);
}
function saveConfig(file, content) {
  // A linked file belongs to the owner's dotfiles: the link moves into the backup and its target stays as it is.
  if (fs.lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()) preserve(file);
  else if (fs.existsSync(file)) {
    const destination = path.join(backup, path.relative(home, file));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(file, destination);
    journal.note('written', file, destination);
  } else journal.note('created', file);
  fs.writeFileSync(file, content);
}
async function install() {
  settle();
  const previous = journals.readRecord(installationFile);
  const sameHome = previous && path.resolve(previous.home || '') === home;
  const { verifiedSkills } = require('./superpowers.cjs');
  const extras = options.superpowers ? verifiedSkills(path.resolve(options.superpowers)) : [];
  const sourceSkills = path.join(root, 'skills');
  journal = journals.start(installationFile, home, backup);
  updating = Boolean(sameHome);
  snapshotInstructions();
  const instructionDir = dedicated ? path.join(backup, '.instructions') : path.join(root, 'generated');
  const revision = render(home, instructionDir);
  // Each assistant gets its own catalogue under ~/.agents/harness-skill-catalog. A reinstall rebuilds the links in
  // place and keeps Claude's synced folder; synced skills at the old location move in after a copy in the backup.
  // An owner's skills from the layout before the catalogues are looked for once: after that they are in the catalogue, or removed on purpose.
  for (const made of ['', ...providers].map(name => path.join(home, '.agents', 'harness-skill-catalog', name))) if (!fs.existsSync(made)) journal.note('created', made);
  beforeCatalogs = journal.count();
  catalogs = installCatalogs({
    base: path.join(home, '.agents'), source: sourceSkills, providers, extras, withhold: withholdSynced, note: journal.note,
    legacy: sameHome && !previous.ownSkillsMoved ? [path.join(home, '.agents', 'harness-skill-catalog'), previous.backup, previous.restore] : [],
    previous: { claudeSkills: [path.join(home, '.claude', 'skills')], codexSkills: [path.join(home, '.codex', 'skills'), path.join(home, '.agents', 'skills')] },
    backupDir: backup,
  });
  if (wants('claude')) preserve(path.join(home, ".claude", "AGENTS.md"));
  for (const dir of ['scripts', 'rules', 'skills', 'task-system', 'output-styles']) {
    for (const provider of providers) {
      if (dir === 'rules' && provider === 'claude') continue;
      link(path.join(home, '.' + provider, dir), dir === 'skills' ? catalogs[provider] : path.join(root, dir), true);
    }
  }
  for (const provider of providers) {
    const commands = path.join(home, '.' + provider, 'commands');
    if (visibility.isRetiredCommands(commands)) preserve(commands);
  }
  // v2 loads no general rules: Claude would read every .md under ~/.claude/rules, so that link is
  // moved into the backup. ~/.codex/rules stays: it holds Codex's own approvals (rules/default.rules).
  const claudeRules = path.join(home, '.claude', 'rules');
  if (wants('claude') && fs.lstatSync(claudeRules, { throwIfNoEntry: false })) preserve(claudeRules);
  if (wants('codex')) link(path.join(home, '.agents', 'skills'), catalogs.codex, true);
  // Claude lists every agent in every chat (13,006 bytes for these 50 in Study 6), so a project that
  // uses them links them with tools/agents.cjs. An earlier install's link moves into the backup.
  const claudeAgents = path.join(home, '.claude', 'agents');
  if (wants('claude') && fs.existsSync(claudeAgents) && fs.realpathSync(claudeAgents).toLowerCase() === fs.realpathSync(path.join(root, 'agents')).toLowerCase()) preserve(claudeAgents);
  if (wants('codex')) link(path.join(home, '.codex', 'agents'), path.join(root, 'generated', 'codex-agents'), true);
  // One instruction file per assistant. Claude's omits the rules and style it loads natively.
  const instructions = [];
  if (wants('claude')) instructions.push(path.join(home, '.claude', 'CLAUDE.md'));
  if (wants('codex')) instructions.push(path.join(home, '.codex', 'AGENTS.md'));
  for (const file of instructions) link(file, path.join(instructionDir, file.endsWith('CLAUDE.md') ? 'CLAUDE.md' : 'INSTRUCTIONS.md'), false);
  const policyEnv = JSON.parse(fs.readFileSync(path.join(root, POLICY), 'utf8')).env;
  const wanted = { ...policyEnv, ...envOverrides };
  // Hooks read their env through dispatch.cjs, which lets a harness-env.json in each assistant's folder win over the policy.
  for (const provider of providers) {
    const file = path.join(home, '.' + provider, 'harness-env.json');
    if (Object.keys(envOverrides).length) saveConfig(file, JSON.stringify(envOverrides, null, 2) + '\n');
    else if (fs.existsSync(file)) { saveConfig(file, '{}\n'); fs.rmSync(file); }
  }
  let styleSet = previous?.outputStyleSet ?? false;
  if (wants('claude')) {
    const settingsFile = path.join(home, '.claude', 'settings.json');
    const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8').replace(/^\uFEFF/, '')) : {};
    // The style is the harness's to remove only when this record says it set it (a record without the field predates the option).
    const ours = Boolean(sameHome) && settings.outputStyle === 'plain-language' && (previous.outputStyleSet ?? true);
    if (outputStyle === 'none') { if (ours) delete settings.outputStyle; styleSet = false; }
    else if (!Object.hasOwn(settings, 'outputStyle')) { settings.outputStyle = 'plain-language'; styleSet = true; }
    else styleSet = ours;
    // Your own hooks stay, except any that run from ~/.claude/scripts, which now links to the harness's folder.
    settings.hooks = mergeHooks(settings.hooks, JSON.parse(fs.readFileSync(path.join(root, 'generated', 'claude-hooks.json'), 'utf8')).hooks,
      hook => isHarnessHook(hook) || /[\\/]\.claude[\\/]scripts[\\/]/.test(hook.command || ''));
    settings.env = { ...retireEnv(settings.env, envKeysOf(installationFile, root, spawnSync), wanted), ...wanted };
    visibility.retireOverrides(settings, previous?.skillOverrides);
    // Its hooks and assets are now loaded through the shared adapter; avoid double execution.
    if (settings.enabledPlugins) for (const name of Object.keys(settings.enabledPlugins)) if (/^(everything-claude-code|ecc)@/.test(name)) settings.enabledPlugins[name] = false;
    saveConfig(settingsFile, JSON.stringify(settings, null, 2) + '\n');
  }
  let codexSkills = { owned: sameHome ? previous.codexSkills || [] : [] };
  if (wants('codex')) {
    link(path.join(home, '.codex', 'hooks.json'), path.join(root, 'generated', 'codex-hooks.json'), false);
    const configFile = path.join(home, '.codex', 'config.toml');
    let config = fs.existsSync(configFile) ? fs.readFileSync(configFile, 'utf8') : '';
    const firstTable = config.search(/^\s*\[/m);
    const header = firstTable < 0 ? config : config.slice(0, firstTable);
    config = header.replace(/^[ \t]*(?:project_doc_max_bytes|"project_doc_max_bytes"|'project_doc_max_bytes')\s*=[^\r\n]*(?:\r?\n|$)/gm, '') + (firstTable < 0 ? '' : config.slice(firstTable));
    config = 'project_doc_max_bytes = 131072\n' + config;
    codexSkills = await require('./install-skill-config.cjs').installerConfig(home, config, sameHome ? previous.codexSkills || [] : [], sourceSkills);
    saveConfig(configFile, codexSkills.text);
  }
  fs.mkdirSync(backup, { recursive: true });
  // restore names the backup that holds the home as it was before the harness: this install's, or the
  // one a reinstall carries forward. A failed install also leaves a folder, so uninstall.cjs cannot pick
  // by date. A record from before this field has none, and uninstall.cjs then picks by date as before.
  const restore = sameHome ? previous.restore : backup;
  // An assistant added by a later install, or a folder the owner made since, has its original in that install's backup.
  const already = sameHome ? previous.providers || PROVIDERS : providers;
  const restores = { ...(sameHome && { ...previous.restores, ...movedAside }), ...Object.fromEntries(providers.filter(name => !already.includes(name)).map(name => ['.' + name, backup])) };
  // Bindings an earlier install made for the other assistant stay in place, so the record keeps naming it for uninstall.cjs.
  const installed = PROVIDERS.filter(name => wants(name) || (sameHome && (previous.providers || PROVIDERS).includes(name)));
  // An assistant left out of this run keeps its own values, in its harness-env.json.
  const kept = installed.filter(name => !wants(name)).map(name => path.join(home, '.' + name, 'harness-env.json')).filter(file => fs.existsSync(file)).map(file => JSON.parse(fs.readFileSync(file, 'utf8')));
  const chosen = { providers: installed, codexWithholdSynced: wants('codex') || !sameHome ? withholdSynced : previous.codexWithholdSynced || [], envOverrides: Object.assign({}, ...kept, envOverrides), outputStyleSet: styleSet, outputStyle: wants('claude') ? outputStyle : previous?.outputStyle };
  journals.writeAtomic(installationFile, JSON.stringify({ install: journal.id, home, backup, restore, ownSkillsMoved: true, ...(Object.keys(restores).length && { restores }), instructions, env: wants('claude') ? Object.keys(wanted) : sameHome ? previous.env || [] : [], skillOverrides: wants('claude') || !sameHome ? [] : previous.skillOverrides || [], codexSkills: codexSkills.owned, ...chosen, revision }, null, 2) + '\n');
  journal.end();
  console.log(JSON.stringify({ installed: root, backup, ...revision }));
}
install().catch(error => {
  if (journal) {
    // Last first: what came after the skill folders, then those, then what came before. A journal that could not be undone stays for the next run.
    const later = journals.revert(installationFile, beforeCatalogs || journal.count());
    if (catalogs) catalogs.undo();
    if (journals.revert(installationFile) && later) journal.end();
  }
  console.error(error.message);
  process.exitCode = 1;
});
