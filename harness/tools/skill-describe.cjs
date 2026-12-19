'use strict';
const fs = require('node:fs');

/** The description line of a SKILL.md's front matter, folded or quoted forms included. */
function describeFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const lines = front ? front[1].split(/\r?\n/) : [];
  const at = lines.findIndex(line => /^description:/.test(line));
  if (at < 0) return '';
  let value = lines[at].replace(/^description:\s*/, '');
  if (/^[>|][-+]?$/.test(value)) {
    const folded = [];
    for (const line of lines.slice(at + 1)) { if (!/^\s+\S/.test(line)) break; folded.push(line.trim()); }
    value = folded.join(' ');
  }
  return value.replace(/^(["'])(.*)\1$/, '$2').replace(/\s+/g, ' ').trim();
}

module.exports = { describeFile };
