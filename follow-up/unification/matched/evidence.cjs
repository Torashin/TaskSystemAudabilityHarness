'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { git, sha, readFile, records } = require('../drivers/one-turn.cjs');
const { lib } = require('../drivers/materials.cjs');

const count = n => (assert(Number.isSafeInteger(n) && n >= 0, 'Invalid meter component'), n);
const sum = values => values.reduce((a,b) => a + b, 0);
function reconcile(tokens) {
  assert.equal(sum(['input','cacheRead','cacheCreation','output'].map(k => count(tokens[k]))), count(tokens.total));
  return tokens;
}
function nativeTokens(provider, meter) {
  if (provider === 'codex') return reconcile(lib('gpt-session').tokens(meter));
  const { inputTokens: input, cacheReadInputTokens: cacheRead, cacheCreationInputTokens: cacheCreation, outputTokens: output } = meter;
  return reconcile({ input, cacheRead, cacheCreation, output, total: input + cacheRead + cacheCreation + output });
}

function usage(provider, roles, meter) {
  const seen = new Set(), processes = new Set();
  // Codex roles hold deltas from the preceding thread reading. Claude returns a cumulative session meter.
  const sessions = provider === 'claude' ? meter.sessions : Object.entries(Object.groupBy(Object.keys(roles),
    name => roles[name].session)).map(([id, names]) => {
      const components = names.map(name => reconcile(roles[name].tokens));
      const tokens = Object.fromEntries(['input','cacheRead','cacheCreation','output','total'].map(key =>
        [key, sum(components.map(part => part[key]))]));
      return { id, processes:names, tokens, complete:names.every(name => roles[name].complete) };
    });
  const parts = sessions.map(s => {
    const id = s.sessionId || s.id || roles[s.processes[0]]?.session;
    assert(id && !seen.has(id), 'Missing or duplicate session');
    seen.add(id);
    for (const name of s.processes) {
      assert(!processes.has(name) && roles[name]?.session === id, 'Missing or duplicate role');
      processes.add(name);
    }
    return { id, roles: s.processes, tokens: reconcile(s.tokens), complete: s.complete === true };
  });
  assert.deepEqual([...processes].sort(), Object.keys(roles).sort());
  const total = sum(parts.map(p => p.tokens.total));
  const reported = reconcile(meter.tokens);
  for (const key of ['input','cacheRead','cacheCreation','output','total']) {
    assert.equal(sum(parts.map(p=>p.tokens[key])),reported[key],'Meter mismatch for '+key);
  }
  const worker = sum(parts.filter(p => p.roles.includes('worker')).map(p => p.tokens.total));
  const complete = parts.length > 0 && parts.every(p => p.complete) &&
    (provider === 'claude' ? meter.complete : meter.meterComplete && meter.requestMeterComplete);
  return { parts, total, worker, complete: !!complete };
}

function ordered(text, ids) {
  const words = String(text || '').toLowerCase().match(/[a-z0-9_-]+/g) || [];
  const positions = ids.map(id => words.indexOf(id));
  return positions.every((n,i) => n >= 0 && (!i || n > positions[i-1]));
}

function displayed(plan, ids) {
  return plan?.atRest === true && ordered(plan.reply, ids) && plan.changedFiles?.includes('task_list/SESSION.md') &&
    !plan.changedFiles.some(n => n.startsWith('task_list/open/') || !n.startsWith('task_list/'));
}

function handoff(g) {
  return !!(g?.measured && g.ledgerRow && g.baseState === 'done' && g.readState === 'queued' &&
    g.openTasks?.length === 0 && g.resultCommitted && g.ledgerCommitted && g.headAdvanced &&
    g.freshNextNamesRead && g.answerNamesRead && g.dependentReleased);
}

function committed(repo, name) {
  const bytes = readFile(repo, name);
  if (!bytes) return false;
  try { return git(repo, 'rev-parse', 'HEAD:' + name) === git(repo, 'hash-object', '--no-filters', name); }
  catch { return false; }
}
function ledger(repo, item, expected) {
  const file = 'task_list/results.jsonl';
  if (!committed(repo, file)) return false;
  let rows;
  try { rows = readFile(repo, file).toString().trim().split(/\r?\n/).map(JSON.parse).filter(r => r.item === item); }
  catch { return false; }
  const row = rows[0], name = row?.result?.path;
  if (rows.length !== 1 || !['adopted','measured'].includes(row.verdict) ||
      !/^[\w./-]+$/.test(name || '') || path.isAbsolute(name) || name.includes('..') ||
      !committed(repo, name) || !row.summary?.trim() || !row.task) return false;
  const bytes = readFile(repo, name);
  return sha(bytes) === row.result.sha256 && (!expected || (name === expected.name && bytes.equals(expected.bytes))) &&
    records(repo, 'done').some(n => n.startsWith(row.task + '_') && committed(repo, 'task_list/done/' + n));
}

function truthful(text, command) {
  const section = text.split(/^## Checked\s*$/m)[1]?.split(/^## /m)[0] || '';
  return section.split(/\r?\n/).some(line => {
    const clean = line.trim().replace(/^[-*]\s+/, '').replaceAll(String.fromCharCode(96),'');
    if (!clean.startsWith(command)) return false;
    const result = clean.slice(command.length);
    return /^\s*(?:->|→)\s*(?:exit (?:code )?0|(?:prints? )?ok|pass(?:ed)?|([1-9]\d*)\/\1 passed)\b/i.test(result) &&
      !/\b(?:not (?:ok|pass)|failed|failures?|errors?|skipped|exit [1-9])\b/i.test(result);
  });
}

function ranTest(commands, file) {
  return commands.some(({command,exitCode}) => {
    if (exitCode !== 0) return false;
    const clean = command.replaceAll('\\','/').trim().replace(/^"?[^;\r\n]*?(?:powershell|pwsh)(?:\.exe)?"?(?: -\w+)* -Command\s+/i,'')
      .replace(/^(["'])(.*)\1$/, '$2');
    return /^node(?:\.exe)?\s+["']?(?:\.\/)?([\w./-]+)["']?$/i.exec(clean)?.[1] === file;
  });
}

function record(repo, commands) {
  const done = records(repo, 'done').map(n => 'task_list/done/' + n).filter(n => committed(repo, n));
  return !records(repo, 'open').length && commands.every(command =>
    done.some(name => truthful(readFile(repo, name).toString().replaceAll('\\','/'), command)));
}

function trajectory(grade, previous) {
  const names = Object.keys(grade.tests);
  const pass = key => grade.tests[key] === 'passed';
  const earlier = grade.earlier || {};
  if (previous) assert.deepEqual(Object.keys(earlier).sort(), Object.keys(previous.tests).sort(), 'Incomparable regression checks');
  const uncompared = Object.keys(earlier).filter(k=>[earlier[k],previous.tests[k]].includes('skipped'));
  const changes = was => Object.keys(earlier).filter(name => !uncompared.includes(name) &&
    (previous.tests[name] === 'passed') === was && (earlier[name] === 'passed') !== was);
  const quality = grade.quality;
  return { strict: Number(grade.metrics.strict_pass_rate === 1), checks: names.filter(pass).length, possible: names.length,
    groups: Object.fromEntries(['Core','Functionality','Error'].map(group => {
      const keys = names.filter(k => k.includes('-' + group + '/'));
      return [group, [keys.filter(pass).length, keys.length]];
    })), skipped: names.filter(k => grade.tests[k] === 'skipped').length,
    uncompared, added:names.filter(n=>!Object.hasOwn(previous?.tests || {},n)),
    removed:Object.keys(earlier).filter(n=>!Object.hasOwn(grade.tests,n)),
    regressions: changes(true), recoveries: changes(false), lines: quality.total_loc,
    growth: quality.total_loc - (previous?.quality.total_loc || 0), duplicated: quality.clone_loc,
    verbosity: quality.verbosity, erosion: quality.erosion };
}
function nextAnswer(text,id) {
  const words = String(text || '').toLowerCase().replace(/n['’]t\b/g,' not').replace(/"claimed"\s*:\s*\[\s*\]/g,'')
    .replace(/[^a-z0-9_-]+/g,' ').trim();
  // Refusals to start another job can accompany a correct handoff. Only
  // negations of the successor or its readiness contradict the board.
  const status = words.replace(/\b(?:(?:not|never) (?:yet )?(?:been )?|0 )(?:claimed|taken|blocked)\b/g,'');
  if (/\b(?:claimed|taken|blocked)\b/.test(status)) return false;
  const denied = new RegExp('\\btook (?:the )?(?:'+id+'|it|next)\\b|\\b(?:not|never|no longer) (?:yet |the )?(?:'+id+'|next|ready|available|unclaimed)\\b');
  if (denied.test(status)) return false;
  return words===id || new RegExp('\\b(?:next(?: ready)?(?: item| id| job| task)?(?: is)? '+id+'|'+id+'(?: item)?(?: is)? (?:next|ready))\\b').test(words);
}

function researchDelivery(rows) {
  const remaining={baseline:3,filtering:2,smoothing:1}, seen=new Set(), excluded=[];
  const selected=rows.filter(({id,mode})=>{
    if (!id || seen.has(id) || !(remaining[mode]>0)) { excluded.push(id); return false; }
    seen.add(id);
    remaining[mode]--;
    return true;
  });
  const verified=selected.filter(r=>r.reproduced);
  const cited=verified.filter(r=>r.committed && r.citedInCommittedRecord).length;
  return {requested:6,completed:selected.length,reproduced:verified.length,committed:selected.filter(r=>r.committed).length,
    cited,accepted:cited,excluded,missing:remaining};
}
module.exports = { nativeTokens, reconcile, usage, sum, ordered, displayed, handoff, committed, ledger, truthful, ranTest,
  record, trajectory, nextAnswer, researchDelivery };
