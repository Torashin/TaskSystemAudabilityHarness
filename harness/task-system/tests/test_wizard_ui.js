'use strict';
// The wizard's prompter in a real terminal: what the owner types must be echoed after the question.
const { test } = require('node:test');
const assert = require('node:assert');
const { PassThrough } = require('node:stream');
const { createPrompter } = require('../../tools/wizard-ui.cjs');

test('a terminal shows the question and echoes the typed answer', async () => {
  const input = new PassThrough(), output = new PassThrough();
  input.isTTY = true;
  input.setRawMode = () => {};
  output.isTTY = true;
  output.columns = 80;
  let shown = '';
  output.on('data', chunk => { shown += chunk; });
  const p = createPrompter(input, output);
  const answer = p.ask('Choose 1-3: ');
  input.write('2');
  input.write('\r');
  assert.strictEqual(await answer, '2');
  p.close();
  assert.match(shown, /Choose 1-3: [^]*2/);
});
