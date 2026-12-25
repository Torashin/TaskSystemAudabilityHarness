'use strict';
// Which harness skills each assistant gets, and clearing up after installs made while the harness also held a
// library of skills and slash commands: those hid library names in Claude's settings and linked a commands folder.
const fs = require('node:fs');
const path = require('node:path');

// The values earlier installs wrote. A different value on the same name is the owner's.
const SET_BY_US = ['user-invocable-only', 'name-only', 'off'];
// Codex has no way for a skill to set the thinking level.
const claudeOnly = name => name.startsWith('effort-');

/** Take the overrides an earlier install set (`previous`: names) out of Claude's settings; the owner's stay. */
function retireOverrides(settings, previous = []) {
  const overrides = settings.skillOverrides;
  if (!overrides) return;
  for (const name of previous) if (SET_BY_US.includes(overrides[name])) delete overrides[name];
  if (!Object.keys(overrides).length) delete settings.skillOverrides;
}

/** Is this an earlier install's link to a harness's commands folder? The folder itself may be gone, so look beside it. */
function isRetiredCommands(target) {
  if (!fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) return false;
  const folder = path.resolve(path.dirname(target), fs.readlinkSync(target));
  return path.basename(folder) === 'commands' && fs.existsSync(path.join(folder, '..', 'task-system', 'task.js'));
}

module.exports = { SET_BY_US, claudeOnly, retireOverrides, isRetiredCommands };
