'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { countTokens } = require('./usage.cjs');
const { describeUsage } = require('./report.cjs');

test('complete sessions retain their numeric total and display', () => {
  const rows = [{ tokens: 7, complete: true }, { tokens: 11 }];
  assert.equal(countTokens(rows), 18);
  assert.equal(describeUsage(rows), '18 raw tokens');
});
