'use strict';
// Where one worker's requests went, from its native event stream.
// A request is one assistant message ID. Its cache reads cover the whole conversation so far,
// so a count beside an action says what was read while doing it, not what removing it would save.
const fs = require('node:fs');

const FIELDS = { input: 'input_tokens', cacheCreation: 'cache_creation_input_tokens', cacheRead: 'cache_read_input_tokens', output: 'output_tokens' };
const text = content => typeof content === 'string' ? content : (content || []).map(part => part.text || '').join(' ');

function actions(call) {
  const command = String(call.input?.command || ''), file = String(call.input?.file_path || '').replaceAll('\\', '/');
  const found = [];
  if (['Edit', 'Write', 'NotebookEdit'].includes(call.name)) {
    found.push(/\/task_list\/|\.md$/i.test(file) ? 'note' : /\/tests?\//.test(file) ? 'test-edit' : 'source-edit');
  }
  const task = /task\.js["']?\s+(?:queue\s+)?(\w+)|\$T\s+(?:queue\s+)?(\w+)/.exec(command);
  if (task) found.push('task', 'task:' + (task[1] || task[2]));
  // A commit message or a --checked note can quote the test command, so only a statement that starts with node counts.
  const statements = command.replace(/"[^"]*"|'[^']*'/g, quoted => /\s/.test(quoted) ? '""' : quoted).split(/[;\n|&{}()]+/).map(part => part.trim());
  if (/\bfinish\b[^\n;]*--run\b/.test(command)) found.push('finish-run');
  else if (statements.some(part => /^node(?:\.exe)?\s+["']?(?:\.[\\/])?[\w./\\-]*(?:test[\\/][\w.-]+\.js|check\.cjs)\b/i.test(part))) found.push('check');
  if (/\bgit\b[^\n;|]*\bcommit\b/.test(command)) found.push('commit');
  return found;
}

/** One row per request, with the tools it called and how each ended. */
function requests(events) {
  const rows = new Map(), calls = new Map();
  for (const event of events) {
    const message = event.message, parts = Array.isArray(message?.content) ? message.content : [];
    if (event.type === 'assistant' && message?.id) {
      const row = rows.get(message.id) || { n: rows.size + 1, tokens: { input: 0, cacheCreation: 0, cacheRead: 0, output: 0 }, calls: [] };
      for (const [key, field] of Object.entries(FIELDS)) row.tokens[key] = Math.max(row.tokens[key], Number(message.usage?.[field]) || 0);
      for (const part of parts) if (part.type === 'tool_use' && !calls.has(part.id)) {
        const call = { name: part.name, actions: actions(part), failed: null, input: part.input };
        calls.set(part.id, call);
        row.calls.push(call);
      }
      rows.set(message.id, row);
    }
    for (const part of parts) if (part.type === 'tool_result' && calls.has(part.tool_use_id)) {
      const call = calls.get(part.tool_use_id), output = text(part.content);
      // PowerShell reports a failed git commit as text while the tool call itself succeeds.
      call.failed = Boolean(part.is_error) || call.actions.includes('commit') && /error: pathspec|Missing file specification|^fatal:/m.test(output);
      // The fixtures print either "3 passed" or node:test's "# pass 12" and "# fail 0" lines.
      call.green = !part.is_error && (/\b\d+ passed\b/.test(output) || /# pass [1-9]\d*/.test(output) && !/# fail [1-9]/.test(output));
    }
  }
  return [...rows.values()];
}

function summarize(events) {
  const rows = requests(events), all = rows.flatMap(row => row.calls);
  const has = name => call => call.actions.includes(name);
  const withAction = name => rows.filter(row => row.calls.some(has(name)));
  const sum = (list, key) => list.reduce((total, row) => total + row.tokens[key], 0);
  const firstEdit = rows.find(row => row.calls.some(has('source-edit')));
  const lastEdit = rows.filter(row => row.calls.some(call => has('source-edit')(call) || has('test-edit')(call))).at(-1);
  const taskVerbs = {};
  for (const call of all) for (const action of call.actions) if (action.startsWith('task:')) taskVerbs[action.slice(5)] = (taskVerbs[action.slice(5)] || 0) + 1;
  return { requests: rows.length, toolCalls: all.length, failedToolCalls: all.filter(call => call.failed).length,
    cacheRead: sum(rows, 'cacheRead'), cacheCreation: sum(rows, 'cacheCreation'),
    requestsBeforeFirstSourceEdit: firstEdit ? firstEdit.n - 1 : null, requestsAfterLastEdit: lastEdit ? rows.length - lastEdit.n : null,
    taskRequests: withAction('task').length, taskRequestCacheRead: sum(withAction('task'), 'cacheRead'), taskVerbs,
    checks: all.filter(has('check')).length, greenChecks: all.filter(call => has('check')(call) && call.green).length,
    finishRuns: all.filter(has('finish-run')).length, greenFinishRuns: all.filter(call => has('finish-run')(call) && !call.failed).length,
    commits: all.filter(has('commit')).length, failedCommits: all.filter(call => has('commit')(call) && call.failed).length,
    notes: all.filter(has('note')).length };
}

const read = file => fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });

if (require.main === module) {
  const [file, mode] = process.argv.slice(2), events = read(file);
  if (mode === '--list') {
    for (const row of requests(events)) console.log('#' + row.n, 'cr=' + row.tokens.cacheRead, row.calls.map(call =>
      call.name + '[' + call.actions.join(',') + ']' + (call.failed ? '!' : '') + ' ' +
      String(call.input?.command || call.input?.file_path || '').replace(/\s+/g, ' ').slice(0, 150)).join(' || '));
  } else console.log(JSON.stringify(summarize(events), null, 1));
}
module.exports = { actions, read, requests, summarize };
