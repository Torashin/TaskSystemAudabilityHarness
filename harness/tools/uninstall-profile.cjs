'use strict';
// Undo tools/install.cjs --isolated without deleting anything. The whole profile folder
// (<home>/.agents/coding-harness, which holds sessions, memory and credential copies) moves into
// <home>/.agents/harness-backups/<time>-coding-harness/coding-harness, and the entries that coding-profile.cjs
// registered outside it (the "(Harness)" agents in <home>/.jetbrains/acp.json) are removed. Everything is
// all-or-nothing: if the folder cannot move, the registration files are put back as they were.
// To restore, move the folder back and copy the saved acp.json over the current one.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const USAGE = 'usage: node tools/uninstall-profile.cjs [home]';
const profileOf = home => path.join(home, '.agents', 'coding-harness');
const acpOf = home => path.join(home, '.jetbrains', 'acp.json');
const norm = file => process.platform === 'win32' ? path.resolve(file).toLowerCase() : path.resolve(file);
const inside = (file, folder) => typeof file === 'string' && (norm(file) === norm(folder) || norm(file).startsWith(norm(folder) + path.sep));

/** The acp.json agent entries whose assistant home or adapter lies inside the profile. */
function profileEntries(config, profile) {
  return Object.entries(config?.agent_servers || {}).filter(([, agent]) =>
    [agent?.env?.CODEX_HOME, agent?.env?.CLAUDE_CONFIG_DIR, ...(agent?.args || [])].some(value => inside(value, profile))).map(([name]) => name);
}

/** What uninstallProfile would do, without doing it. Throws when there is no profile folder. */
function planProfile(home) {
  const profile = profileOf(home);
  if (!fs.statSync(profile, { throwIfNoEntry: false })?.isDirectory()) throw new Error('No isolated profile at ' + profile + ': nothing to undo.');
  const file = acpOf(home), text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  let config = null;
  try { config = text === null ? null : JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw new Error('Cannot read ' + file + ': not valid JSON. Fix or remove it, then run again.'); }
  return { profile, acp: file, text, config, entries: profileEntries(config, profile) };
}

function uninstallProfile(home) {
  const plan = planProfile(home);
  const backup = path.join(home, '.agents', 'harness-backups', new Date().toISOString().replace(/[:.]/g, '-') + '-coding-harness');
  const movedTo = path.join(backup, 'coding-harness');
  const changed = plan.entries.length > 0;
  fs.mkdirSync(backup, { recursive: true });
  try {
    if (changed) {
      fs.writeFileSync(path.join(backup, 'acp.json'), plan.text);
      const agents = { ...plan.config.agent_servers };
      for (const name of plan.entries) delete agents[name];
      fs.writeFileSync(plan.acp, JSON.stringify({ ...plan.config, agent_servers: agents }, null, 2) + '\n');
    }
    fs.renameSync(plan.profile, movedTo);
  } catch (error) {
    if (changed) fs.writeFileSync(plan.acp, plan.text);
    for (const name of fs.readdirSync(backup)) fs.rmSync(path.join(backup, name), { force: true });
    fs.rmdirSync(backup);
    throw new Error('The profile folder could not be moved (' + error.message + '). Close anything using ' + plan.profile + ' and run again; nothing was changed.');
  }
  return { uninstalled: plan.profile, movedTo, backup, removedEntries: plan.entries.map(name => ({ file: plan.acp, name })), savedFiles: changed ? [path.join(backup, 'acp.json')] : [] };
}

module.exports = { planProfile, uninstallProfile };
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => arg.startsWith('-'))) { console.error(USAGE); process.exit(1); }
  try { console.log(JSON.stringify(uninstallProfile(path.resolve(args[0] || os.homedir())))); } catch (error) { console.error(error.message); process.exit(1); }
}
