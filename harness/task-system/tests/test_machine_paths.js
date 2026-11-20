'use strict';
// No file the harness runs or loads names one machine's home folder. core/machine.md once sent
// C:/Users/<owner>/... to every install, where that folder did not exist. Test fixtures are skipped:
// they use made-up homes such as C:/Users/x.
// Run: node --test task-system/tests/test_machine_paths.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const HOME_PATH = /\b[A-Za-z]:[\\/]{1,2}Users[\\/]{1,2}[A-Za-z][\w.-]*|\/(?:Users|home)\/[A-Za-z][\w.-]*\//;
const filesIn = dir => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? (e.name === 'tests' ? [] : filesIn(path.join(dir, e.name))) : [path.join(dir, e.name)]);

test('no home-folder path in core/, tools/, checks/, task-system/ or the hooks the policy runs', () => {
  const policy = JSON.parse(fs.readFileSync(path.join(ROOT, 'core', 'policy.json'), 'utf8'));
  const scanned = [...['core', 'tools', 'checks', 'task-system'].flatMap(d => filesIn(path.join(ROOT, d))),
    ...policy.hooks.filter(h => h.args).map(h => path.join(ROOT, h.args[1]))];
  const found = scanned.flatMap(file => {
    const hit = fs.readFileSync(file, 'utf8').match(HOME_PATH);
    return hit ? [path.relative(ROOT, file).replace(/\\/g, '/') + ': ' + hit[0]] : [];
  });
  assert.deepEqual(found, []);
});

test('the pattern catches Windows, macOS and Linux homes', () => {
  for (const sample of ['C:/Users/jkind/.agents', 'C:\\\\Users\\\\ann\\\\x', 'see /Users/ann/code/', 'in /home/bob/.claude/']) assert.match(sample, HOME_PATH);
  for (const sample of ['C:/Program Files/Git/bin/bash.exe', '$HOME/.claude/task-system', '~/.agents/harness-local.md']) assert.doesNotMatch(sample, HOME_PATH);
});
