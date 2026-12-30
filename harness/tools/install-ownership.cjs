'use strict';
// Which files and hooks the harness wrote, so that install.cjs and uninstall.cjs never take one of the owner's for theirs.
const fs = require('node:fs');
const path = require('node:path');
const { isRetiredCommands } = require('./skill-visibility.cjs');

const DISPATCH = /^node (["']?)[^"']*[\\/]tools[\\/]dispatch\.cjs\1 (?:claude|codex) [A-Za-z]+$/;
/** True only for the exact command render.cjs writes, from any harness copy. */
const isHarnessHook = hook => DISPATCH.test(hook?.command || '');

/** `hooks` without the ones `drop` picks out; empty groups and events go too. */
function withoutHooks(hooks, drop = isHarnessHook) {
  const out = {};
  for (const [event, groups] of Object.entries(hooks || {})) {
    const kept = groups.map(group => ({ ...group, hooks: (group.hooks || []).filter(hook => !drop(hook)) })).filter(group => group.hooks.length);
    if (kept.length) out[event] = kept;
  }
  return out;
}
/** The owner's hooks from `hooks`, followed by the harness's. */
function mergeHooks(hooks, harnessHooks, drop) {
  const out = withoutHooks(hooks, drop);
  for (const [event, groups] of Object.entries(harnessHooks)) out[event] = [...(out[event] || []), ...groups];
  return out;
}

const text = file => { try { return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); } catch { return ''; } };
function commandsIn(file) {
  try { return Object.values(JSON.parse(text(file)).hooks || {}).flat().flatMap(group => group.hooks || []); } catch { return []; }
}
function isHarnessLink(file) {
  const target = path.resolve(path.dirname(file), fs.readlinkSync(file));
  if (/[\\/](harness-skill-catalog|\.combined-skills)([\\/]|$)/.test(target) || isRetiredCommands(file)) return true;
  if ([1, 2].some(up => fs.existsSync(path.resolve(target, ...Array(up).fill('..'), 'tools', 'install.cjs')))) return true;
  // A link to a harness folder that has since gone: it still has the name the installer gives it.
  return !fs.existsSync(file) && [path.basename(file), 'codex-agents'].includes(path.basename(target));
}

/** True when the thing at `file`, in one of the places install.cjs writes to, came from a harness install. */
function isHarnessFile(file) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return false;
  if (stat.isSymbolicLink()) return isHarnessLink(file);
  const name = path.basename(file);
  if (stat.isDirectory()) return name === 'harness-skill-catalog';
  if (name === 'CLAUDE.md' || name === 'AGENTS.md') return text(file).startsWith('# Shared harness');
  if (name === 'hooks.json') { const hooks = commandsIn(file); return hooks.length > 0 && hooks.every(isHarnessHook); }
  if (name === 'settings.json') return commandsIn(file).some(isHarnessHook);
  if (name === 'config.toml') return /^project_doc_max_bytes = 131072\r?$/m.test(text(file));
  return name === 'harness-env.json';
}

// An isolated profile has no install record, so generated/.profile-home names the home whose notes are in generated/.
const profileMark = root => path.join(root, 'generated', '.profile-home');
function markProfileHome(root, home) {
  fs.mkdirSync(path.join(root, 'generated'), { recursive: true });
  fs.writeFileSync(profileMark(root), home);
}
/** That home, while its profile still uses this copy's files; otherwise null. */
function profileHome(root) {
  const home = text(profileMark(root)), profile = path.join(home, '.agents', 'coding-harness');
  const linked = home && [['.claude/CLAUDE.md', 'CLAUDE.md'], ['.codex/AGENTS.md', 'INSTRUCTIONS.md']].some(([file, source]) => {
    const [a, b] = [path.join(profile, file), path.join(root, 'generated', source)].map(name => fs.statSync(name, { throwIfNoEntry: false }));
    return a && b && a.dev === b.dev && a.ino === b.ino;
  });
  return linked ? home : null;
}

module.exports = { profileHome, markProfileHome, isHarnessHook, isHarnessFile, withoutHooks, mergeHooks };
