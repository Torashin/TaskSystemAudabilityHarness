'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('the shared queue guide covers the owner controls, including takeover and closing records alone', () => {
  const guide = fs.readFileSync(path.resolve(__dirname, '../../skills/experiment-queue/SKILL.md'), 'utf8');
  const controls = [
    'queue pause', 'queue release', 'queue steer', 'queue status', 'queue rank', 'queue skip',
    '--proposed', 'queue lane --replace', 'T adopt <id>', 'T finish --task <id>', 'queue leave',
    'queue lane --mode interactive', 'queue lane --mode unattended',
  ];
  for (const command of controls) assert.ok(guide.includes(command), command);
  assert.match(guide, /Put .--run. last/);
  assert.match(guide, /--verdict adopted --summary "[^"]+" --commit "[^"]+" --run node verify\.cjs/);
});
