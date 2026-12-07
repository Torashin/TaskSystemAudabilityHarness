'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

function pinnedFixture(scratchHarness, dir) {
  const files = {
    '.codex-plugin': ['plugin.json', '{"name":"superpowers","version":"7.0.2"}\n'],
    skills: ['using-superpowers/SKILL.md', '---\nname: using-superpowers\ndescription: Fixture skill\n---\nUse the fixture.\n'],
  };
  const digest = value => createHash('sha256').update(value).digest('hex');
  const pins = {};
  for (const [folder, [name, text]] of Object.entries(files)) {
    const file = path.join(dir, folder, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    pins[folder] = digest(JSON.stringify([[name, digest(text)]]));
  }
  fs.writeFileSync(path.join(scratchHarness, 'core/superpowers.json'), JSON.stringify(pins));
  return dir;
}

module.exports = { pinnedFixture };
