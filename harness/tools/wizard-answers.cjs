'use strict';
// What the install wizard remembers: the answers, their defaults, the file they are saved in and the
// install.cjs flags they turn into. Only values that differ from the defaults become flags.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { PROVIDERS, ENV_KEYS, hookIds, skillNames, validateEnv } = require('./install-options.cjs');
const { QUESTIONS } = require('./wizard-about.cjs');
const { claudeOnly } = require('./skill-visibility.cjs');

const ANSWERS_FILE = path.join('.agents', 'harness-wizard.json');
const WHERE = ['system', 'isolated', 'custom'];

/** Policy values, plus the two settings the policy leaves to the hooks' own defaults. */
function defaultEnv(root) {
  const policy = JSON.parse(fs.readFileSync(path.join(root, 'core', 'policy.json'), 'utf8')).env;
  return { ECC_FILE_SIZE_LIMIT: '800', HARNESS_BOARD_CONTEXT: 'on', ...policy };
}

/** A first install leaves out every skill but the ones the task commands need (core/skills.json's listed). */
function defaultAnswers(root) {
  const { listed } = JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8'));
  const excluded = skillNames(root).filter(name => !listed.includes(name));
  return { where: 'system', home: '', providers: [...PROVIDERS], excluded, withholdSynced: [], env: defaultEnv(root), disabledHooks: [], outputStyle: 'plain-language', superpowers: '', machineNotes: false, about: null };
}

/** Where the install goes: the user's home, or the folder named for a custom install. */
const targetHome = answers => answers.where !== 'system' && answers.home ? path.resolve(answers.home) : os.homedir();
const answersPath = answers => path.join(targetHome(answers), ANSWERS_FILE);

/** Saved answers laid over the defaults; a value that no longer validates falls back to its default. */
function mergeAnswers(root, saved) {
  const answers = defaultAnswers(root), known = new Set(skillNames(root));
  if (!saved || typeof saved !== 'object') return answers;
  if (WHERE.includes(saved.where)) answers.where = saved.where;
  if (typeof saved.home === 'string') answers.home = saved.home;
  if (answers.where === 'custom' && !answers.home) answers.where = 'system';
  if (Array.isArray(saved.providers) && saved.providers.length && saved.providers.every(name => PROVIDERS.includes(name))) answers.providers = PROVIDERS.filter(name => saved.providers.includes(name));
  if (Array.isArray(saved.excluded)) answers.excluded = saved.excluded.filter(name => known.has(name));
  if (Array.isArray(saved.withholdSynced)) answers.withholdSynced = saved.withholdSynced.filter(name => typeof name === 'string');
  for (const key of ENV_KEYS) {
    try { if (saved.env && key in saved.env) answers.env[key] = validateEnv([key + '=' + saved.env[key]])[key]; } catch { /* keeps the default */ }
  }
  const hooks = hookIds(root);
  if (Array.isArray(saved.disabledHooks)) answers.disabledHooks = hooks.filter(id => saved.disabledHooks.includes(id));
  if (saved.outputStyle === 'none') answers.outputStyle = 'none';
  if (typeof saved.superpowers === 'string' && fs.existsSync(saved.superpowers)) answers.superpowers = saved.superpowers;
  answers.machineNotes = saved.machineNotes === true;
  if (saved.about && QUESTIONS.every(([key]) => typeof saved.about[key] === 'string')) answers.about = saved.about;
  return answers;
}

function loadAnswers(root, file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { throw new Error('Cannot read answers from ' + file + ': not valid JSON.'); }
}

function saveAnswers(answers) {
  const file = answersPath(answers);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // The list of custom homes lives in this same file; saving answers must not drop it.
  let customHomes;
  try { customHomes = JSON.parse(fs.readFileSync(file, 'utf8')).customHomes; } catch { /* no earlier file */ }
  fs.writeFileSync(file, JSON.stringify(customHomes ? { ...answers, customHomes } : answers, null, 2) + '\n');
  return file;
}

/** The install.cjs arguments for these answers. `synced` is the names of every synced skill found; withholding all of them is written as `all`. */
function flagsFor(answers, root, synced = []) {
  const flags = [], defaults = defaultEnv(root), claude = answers.providers.includes('claude');
  if (answers.where === 'isolated') flags.push('--isolated');
  if (answers.where === 'custom' || (answers.where === 'isolated' && answers.home)) flags.push('--home', targetHome(answers));
  if (answers.providers.length < PROVIDERS.length) flags.push('--providers', answers.providers.join(','));
  // Whichever list is shorter: the skills installed, or the ones left out (none left out is install.cjs's default).
  const installed = skillNames(root).filter(name => !answers.excluded.includes(name));
  if (answers.excluded.length && installed.length <= answers.excluded.length) flags.push('--skills', installed.filter(name => !claudeOnly(name)).join(',')); // install.cjs always adds those
  else if (answers.excluded.length) flags.push('--exclude-skills', [...answers.excluded].sort().join(','));
  if (answers.withholdSynced.length && answers.providers.includes('codex')) flags.push('--codex-withhold-synced', synced.length && answers.withholdSynced.length === synced.length ? 'all' : [...answers.withholdSynced].sort().join(','));
  for (const key of ENV_KEYS) if (answers.env[key] !== defaults[key]) flags.push('--env', key + '=' + answers.env[key]);
  if (answers.disabledHooks.length) flags.push('--disable-hooks', answers.disabledHooks.join(','));
  if (claude && answers.outputStyle === 'none') flags.push('--output-style', 'none');
  if (answers.superpowers && answers.where !== 'isolated') flags.push('--superpowers', path.resolve(answers.superpowers));
  return flags;
}

const quote = arg => /^[\w@%+=:,./\\-]+$/.test(arg) ? arg : JSON.stringify(arg);
const commandLine = (flags, tool = 'install') => ['node tools/' + tool + '.cjs', ...flags.map(quote)].join(' ');

module.exports = { ANSWERS_FILE, defaultEnv, defaultAnswers, mergeAnswers, loadAnswers, saveAnswers, answersPath, targetHome, flagsFor, commandLine };
