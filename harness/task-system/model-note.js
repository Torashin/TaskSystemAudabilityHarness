'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

/** One line for the assistant when Claude Code is too old for the newest models, else ''. */
function modelNote(configDir = process.env.CLAUDE_CONFIG_DIR) {
  let entries;
  try {
    const config = JSON.parse(fs.readFileSync(path.join(configDir || os.homedir(), '.claude.json'), 'utf8'));
    entries = config.additionalModelOptionsCache.filter(entry => entry.disabled && /^cc-update-required/.test(entry.value));
  } catch { return ''; } // A session start must not fail over another program's cache file.
  if (!entries.length) return '';
  const names = entries.map(entry => entry.label.replace(' (disabled)', ''));
  const families = [...new Set(names.map(name => name.split(' ')[0].toLowerCase()))];
  const version = entries.map(entry => /Update to (\d[\d.]*\+?)/.exec(entry.description)?.[1]).find(Boolean);
  const subject = families.length > 1 ? `names ${families.join(' and ')} start older ones` : `name ${families[0]} starts an older one`;
  return `Claude Code is too old for the newest models (${names.join(', ')}), so the ${subject}. `
    + `Tell the user to run \`claude update\`${version ? ` (needs ${version})` : ''}. `
    + 'Until then give helpers the exact id of the newest version where the tool accepts one.';
}

module.exports = { modelNote };
