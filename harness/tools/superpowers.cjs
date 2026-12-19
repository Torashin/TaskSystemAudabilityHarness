'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { hash } = require('./render.cjs');

function verifiedSkills(plugin) {
  const pins = require('../core/superpowers.json');
  for (const [name, digest] of Object.entries(pins)) {
    const dir = path.join(plugin, name);
    const files = [];
    for (const entry of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const file = path.join(entry.parentPath, entry.name);
      if (!entry.isFile()) throw new Error('Unexpected Superpowers release entry: ' + file);
      files.push([path.relative(dir, file).split(path.sep).join('/'), hash(fs.readFileSync(file))]);
    }
    files.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    if (hash(JSON.stringify(files)) !== digest) throw new Error('Superpowers 7.0.2 checksum mismatch for ' + name);
  }
  const dir = path.join(plugin, 'skills');
  return fs.readdirSync(dir).filter(name => fs.existsSync(path.join(dir, name, 'SKILL.md')))
    .map(name => [name, fs.realpathSync(path.join(dir, name))]);
}

module.exports = { verifiedSkills };
