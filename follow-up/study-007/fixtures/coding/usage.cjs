'use strict';

function countTokens(sessions) {
  return sessions.reduce((total, row) => total + row.tokens, 0);
}

module.exports = { countTokens };
