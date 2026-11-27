'use strict';
const fs = require('node:fs');

// Each public module in a disposable reference checkout can use this standalone implementation.
function countTokens(rows) {
  return rows.reduce((sum, row) => sum + row.tokens, 0);
}

function measureTokens(rows) {
  return { tokens: countTokens(rows), complete: rows.every(row => row.complete !== false) };
}

function describeUsage(rows, unit = 'raw tokens') {
  const { tokens, complete } = measureTokens(rows);
  return (complete ? '' : 'at least ') + tokens + ' ' + unit;
}

module.exports = { countTokens, measureTokens, describeUsage };
if (require.main === module) console.log(describeUsage(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))));
