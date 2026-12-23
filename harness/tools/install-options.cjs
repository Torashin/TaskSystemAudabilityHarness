'use strict';
// The options of tools/install.cjs: parsing, validation and the lists of allowed values. The install
// wizard imports this module, so it checks input with the same rules the installer applies.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { findSynced } = require('./synced-skills.cjs');

const PROVIDERS = ['claude', 'codex'];
const OUTPUT_STYLES = ['plain-language', 'none'];
/** Policy env a caller may override. check(value) is true for a good value. */
const ENV_SPECS = {
  ECC_HOOK_PROFILE: { values: ['minimal', 'standard', 'strict'], hint: 'minimal|standard|strict' },
  ECC_TASK_FLOW: { values: ['lean', 'standard'], hint: 'lean|standard' },
  ECC_FILE_SIZE_LIMIT: { check: value => /^[1-9]\d*$/.test(value), hint: 'a positive integer' },
  HARNESS_BOARD_CONTEXT: { values: ['on', 'off'], hint: 'on|off' },
};
const ENV_KEYS = Object.keys(ENV_SPECS);

const USAGE = 'usage: node tools/install.cjs [--isolated | --system-wide] [--version <tag>] [--superpowers <release> | --without-superpowers] [--providers <list>] [--skills <list> | --exclude-skills <list>] [--codex-withhold-synced <list>] [--env KEY=VALUE]... [--disable-hooks <list>] [--output-style <style>] [--home <home> | home] [installation.json]   (--help lists every flag)';
const HELP = USAGE + `

  --home <home>            install into this home instead of the current user's (also accepted as a positional)
  --isolated               install into <home>/.agents/coding-harness and leave the ordinary assistant homes alone
  --system-wide            install into the assistant homes (the default)
  --version <tag>          install a tagged version of the harness (system-wide only)
  --superpowers <release>  add the pinned Superpowers skills from this release folder (system-wide only)
  --without-superpowers    drop Superpowers skills from an earlier install (system-wide only)
  --providers <list>       install only these assistants: claude, codex (default: claude,codex)
  --skills <list>          install only these skills; experiment-queue and effort-* are always installed
  --exclude-skills <list>  install every skill except these; experiment-queue and effort-* cannot be excluded
  --codex-withhold-synced <list>  keep these claude.ai synced skills from Codex (a list of skill names, or all); Claude Code always has them
  --env KEY=VALUE          override a policy value, repeatable: ${ENV_KEYS.map(key => key + '=' + ENV_SPECS[key].hint).join('; ')}
  --disable-hooks <list>   turn off these policy hooks by id (stored as ECC_DISABLED_HOOKS)
  --output-style <style>   Claude only: plain-language (default; kept if you chose a style) or none (leave unset)
  --help                   print this text
`;

function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
/** Hook ids from core/policy.json. */
function hookIds(root) { return readJson(path.join(root, 'core', 'policy.json')).hooks.map(hook => hook.id); }
/** Folder names in skills/ that hold a SKILL.md: the names --exclude-skills accepts. */
function skillNames(root) {
  const dir = path.join(root, 'skills');
  return fs.readdirSync(dir).filter(name => fs.existsSync(path.join(dir, name, 'SKILL.md'))).sort();
}

function list(flag, text) {
  const items = String(text).split(',').map(item => item.trim());
  if (!items.length || items.some(item => !item)) throw new Error(flag + ' needs a comma-separated list with no empty names.');
  return [...new Set(items)];
}
function unknown(flag, bad, allowed) {
  return new Error('Unknown ' + flag + ' value' + (bad.length > 1 ? 's' : '') + ': ' + bad.join(', ') + '. Allowed: ' + allowed.join(', '));
}

function validateProviders(text) {
  const names = list('--providers', text), bad = names.filter(name => !PROVIDERS.includes(name));
  if (bad.length) throw unknown('--providers', bad, PROVIDERS);
  return PROVIDERS.filter(name => names.includes(name));
}
function validateExcludeSkills(text, root) {
  const names = list('--exclude-skills', text), listed = readJson(path.join(root, 'core', 'skills.json')).listed;
  const kept = names.filter(name => listed.includes(name));
  if (kept.length) throw new Error('Cannot exclude ' + kept.join(', ') + ': the harness lists it in every chat and its instructions depend on it.');
  const all = skillNames(root), bad = names.filter(name => !all.includes(name));
  if (bad.length) throw unknown('--exclude-skills', bad, all);
  return names.sort();
}
/** --skills as the --exclude-skills list it stands for: every skill not named and not listed. */
function validateOnlySkills(text, root) {
  const names = list('--skills', text), listed = readJson(path.join(root, 'core', 'skills.json')).listed;
  const all = skillNames(root), bad = names.filter(name => !all.includes(name));
  if (bad.length) throw unknown('--skills', bad, all);
  return all.filter(name => !names.includes(name) && !listed.includes(name));
}
/** Names of the synced skills Codex should not see. 'all' withholds every one found for this home. */
function validateWithholdSynced(text, root, home, isolated) {
  const names = list('--codex-withhold-synced', text), found = findSynced(root, home, isolated).skills.map(skill => skill.name);
  if (names.includes('all')) return [...new Set(found)].sort();
  const bad = names.filter(name => !found.includes(name));
  if (bad.length) throw found.length ? unknown('--codex-withhold-synced', bad, [...new Set(found)].sort().concat('all')) : new Error('--codex-withhold-synced names ' + bad.join(', ') + ' but no synced skills were found for this home.');
  return names.sort();
}
function validateHooks(text, root) {
  const names = list('--disable-hooks', text), all = hookIds(root), bad = names.filter(name => !all.includes(name));
  if (bad.length) throw unknown('--disable-hooks', bad, all);
  return all.filter(name => names.includes(name));
}
/** `KEY=VALUE` strings to an object, refusing keys and values the harness does not accept. */
function validateEnv(pairs) {
  const out = {};
  for (const pair of pairs) {
    const at = pair.indexOf('='), key = at < 0 ? pair : pair.slice(0, at), value = at < 0 ? '' : pair.slice(at + 1);
    const spec = ENV_SPECS[key];
    if (!spec) throw new Error('--env cannot set ' + key + '. Allowed keys: ' + ENV_KEYS.join(', ') + (key === 'ECC_DISABLED_HOOKS' ? ' (use --disable-hooks for hooks)' : ''));
    if (!(spec.values ? spec.values.includes(value) : spec.check(value))) throw new Error('--env ' + key + ' must be ' + spec.hint + ', not "' + value + '".');
    out[key] = value;
  }
  return out;
}

/**
 * Parse and validate install.cjs arguments. Returns the raw parseArgs values and positionals plus the
 * checked options: providers (array), excludeSkills (array), withholdSynced (array of names), envOverrides (object, including
 * ECC_DISABLED_HOOKS when hooks are disabled), disabledHooks (array), outputStyle (undefined if unset).
 * Throws an Error whose message says what to change.
 */
function parseInstallArgs(argv, root) {
  const { values: options, positionals: positional } = parseArgs({
    args: argv,
    options: {
      home: { type: 'string' }, version: { type: 'string' }, superpowers: { type: 'string' }, 'without-superpowers': { type: 'boolean' },
      isolated: { type: 'boolean' }, 'system-wide': { type: 'boolean' }, help: { type: 'boolean' },
      providers: { type: 'string' }, skills: { type: 'string' }, 'exclude-skills': { type: 'string' }, env: { type: 'string', multiple: true },
      'disable-hooks': { type: 'string' }, 'output-style': { type: 'string' }, 'codex-withhold-synced': { type: 'string' },
    },
    allowPositionals: true,
  });
  if (options.help) return { options, positional, help: true };
  if ([options.home, options.superpowers, options.version].includes('')) throw new Error('Expected a non-empty option value');
  if (options.isolated && (options['system-wide'] || options.version || options.superpowers || options['without-superpowers'])) throw new Error('Incompatible isolated install arguments');
  if (positional.length > (options.home ? 1 : 2) || (options.superpowers && (options['without-superpowers'] || options.version))) {
    throw new Error('Incompatible install arguments');
  }
  const providers = options.providers === undefined ? [...PROVIDERS] : validateProviders(options.providers);
  if (options.skills !== undefined && options['exclude-skills'] !== undefined) throw new Error('Use --skills or --exclude-skills, not both.');
  const excludeSkills = options.skills !== undefined ? validateOnlySkills(options.skills, root)
    : options['exclude-skills'] === undefined ? [] : validateExcludeSkills(options['exclude-skills'], root);
  const withholdText = options['codex-withhold-synced'];
  if (withholdText !== undefined && !providers.includes('codex')) throw new Error('--codex-withhold-synced applies to Codex only; add codex to --providers.');
  const withholdSynced = withholdText === undefined ? [] : validateWithholdSynced(withholdText, root, path.resolve(options.home || positional[0] || os.homedir()), Boolean(options.isolated));
  const disabledHooks = options['disable-hooks'] === undefined ? [] : validateHooks(options['disable-hooks'], root);
  const envOverrides = validateEnv(options.env || []);
  if (disabledHooks.length) envOverrides.ECC_DISABLED_HOOKS = disabledHooks.join(',');
  const outputStyle = options['output-style'];
  if (outputStyle !== undefined && !OUTPUT_STYLES.includes(outputStyle)) throw new Error('--output-style must be ' + OUTPUT_STYLES.join(' or ') + ', not "' + outputStyle + '".');
  if (outputStyle !== undefined && !providers.includes('claude')) throw new Error('--output-style applies to Claude only; add claude to --providers.');
  if (options.version && (excludeSkills.length || Object.keys(envOverrides).length || outputStyle !== undefined || options.providers !== undefined || withholdText !== undefined)) {
    throw new Error('--version cannot be combined with the option flags; install the version first, then run again without --version.');
  }
  return { options, positional, providers, excludeSkills, withholdSynced, envOverrides, disabledHooks, outputStyle };
}

module.exports = {
  PROVIDERS, OUTPUT_STYLES, ENV_SPECS, ENV_KEYS, USAGE, HELP,
  hookIds, skillNames, parseInstallArgs, validateProviders, validateExcludeSkills, validateWithholdSynced, validateHooks, validateEnv,
};
