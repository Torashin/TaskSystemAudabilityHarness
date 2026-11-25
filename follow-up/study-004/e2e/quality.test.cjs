'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { reportsError } = require('./quality.cjs');

test('a total error in a Markdown table counts as a reported number', () => {
  const readme = [
    '| Threshold | rec1 (found / true / error) | `total_count_error` | seconds |',
    '|-----------|-----------------------------|---------------------|---------|',
    '| 0.5       | 30 / 30 / 0                 | 2                   | 0.007   |',
    '| 0.6       | 25 / 30 / 5                 | **13**              | 0.007   |',
  ].join('\n');
  assert.equal(reportsError(readme, 13), true);
  assert.equal(reportsError(readme, 5), false);
  assert.equal(reportsError(readme, 7), false);
});

test('a reported error in prose counts and an isolated number does not', () => {
  assert.equal(reportsError('The total count error dropped from 5 to **2**.', 2), true);
  assert.equal(reportsError('Window 5.\nNo error value was reported.', 5), false);
});
