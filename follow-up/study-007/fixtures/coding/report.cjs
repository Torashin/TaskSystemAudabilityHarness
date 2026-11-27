'use strict';
const fs = require('node:fs');
const { countTokens } = require('./usage.cjs');

function describeUsage(sessions) {
  return countTokens(sessions) + ' raw tokens';
}

module.exports = { describeUsage };
if (require.main === module) console.log(describeUsage(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))));
