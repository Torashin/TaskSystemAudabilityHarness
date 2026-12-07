'use strict';
const path = require('node:path');
const test = require('node:test');
const replay = require('../../harness/task-system/tests/test_reorder_relay.js');

const cli = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '../../harness/task-system/task.js');
test('reorder replay for ' + cli, t => replay(t, cli));
