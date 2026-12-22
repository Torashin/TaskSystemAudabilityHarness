'use strict';
// Run: node --test task-system/tests/test_model_note.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { modelNote } = require('../model-note.js');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-model-note-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const note = text => { fs.writeFileSync(path.join(DIR, '.claude.json'), text); return modelNote(DIR); };
const cache = entries => JSON.stringify({ additionalModelOptionsCache: entries });
const old = (name, description = `Update to 2.1.354+ to use ${name}`) => ({ value: 'cc-update-required-1', label: `${name} (disabled)`, description, disabled: true });

test('names the models and the version needed', () => {
  assert.equal(note(cache([old('Opus 5.6'), old('Sonnet 5.6')])), 'Claude Code is too old for the newest models (Opus 5.6, Sonnet 5.6), so the names opus and sonnet start older ones. Tell the user to run `claude update` (needs 2.1.354+). Until then give helpers the exact id of the newest version where the tool accepts one.');
  assert.match(note(cache([old('Opus 5.6', '')])), /the name opus starts an older one\. Tell the user to run `claude update`\. /);
});

test('says nothing without such entries or a readable file', () => {
  assert.equal(note(cache([{ value: 'x', label: 'X' }])), '');
  assert.equal(note('{}'), '');
  assert.equal(note('not json'), '');
  assert.equal(modelNote(path.join(DIR, 'missing')), '');
});
