'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { history } = require('./materials.cjs');

// The archived drivers expose these private functions from the same frozen source.
const file = path.join(history, 'decision-grade.cjs'), loaded = new Module(file, module);
loaded.filename = file;
loaded.paths = Module._nodeModulePaths(history);
loaded._compile(fs.readFileSync(file, 'utf8') + '\nObject.assign(module.exports, { sandbox, gradeResearch, gradeDefects });', file);
module.exports = loaded.exports;
