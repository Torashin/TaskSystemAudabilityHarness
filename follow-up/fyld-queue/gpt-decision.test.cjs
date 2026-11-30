'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { GptSession, difference, price, tokens, zero } = require('./gpt-session.cjs');
const { inside, options } = require('./gpt-profile.cjs');
const { argsFor } = require('./gpt-decision.cjs');
const { partial } = require('./gpt-readiness.cjs');

const meter = (input, cached, output, write = 0) => ({ inputTokens: input, cachedInputTokens: cached, cacheWriteInputTokens: write,
  outputTokens: output, reasoningOutputTokens: 2, totalTokens: input + output });

test('GPT rates apply once to each disjoint token category, including cached writes', () => {
  const t = tokens(meter(10000, 7000, 500, 1000));
  assert.deepEqual(t, { input: 2000, cacheRead: 7000, cacheCreation: 1000, output: 500, total: 10500 });
  assert.equal(price(t), (2000 * .1 + 7000 * .01 + 1000 * .125 + 500 * .5) / 1e6);
  assert.deepEqual(difference(t, t), zero());
});

test('a resumed role charges only new usage, and repeated meter events count once', () => {
  const previous = tokens(meter(300, 200, 10)), s = Object.assign(Object.create(GptSession.prototype), {
    s: { latest: new Map(), checkBudget() {} }, meter: { previous, tokens: zero(), requests: 0, exact: true },
    sessionId: 'same-worker', unmetered: new Set(['t']), log() {},
  });
  const change = { turnId: 't', tokenUsage: { total: meter(500, 300, 20), last: meter(200, 100, 10) } };
  s.notify('thread/tokenUsage/updated', change);
  s.notify('thread/tokenUsage/updated', change);
  assert.deepEqual(s.meter.tokens, tokens(change.tokenUsage.last));
  assert.equal(s.meter.requests, 1);
  assert.equal(s.meter.exact, true);
  assert.equal(s.unmetered.size, 0);
  s.notify('thread/tokenUsage/updated', { ...change, tokenUsage: { total: meter(900, 400, 40), last: meter(100, 20, 5) } });
  assert.equal(s.meter.exact, false);
});

test('a steer stays in the active turn and waits for its own acknowledgement', async () => {
  const calls = [], role = Object.assign(Object.create(GptSession.prototype), {
    profile: { thread: 'thread' }, messages: [], results: [], pending: 0, serial: Promise.resolve(), active: 't',
    s: {}, disabledPluginIds: ['optional'], log() {}, client: { async call(method, params) { calls.push([method, params]); } },
  });
  const message = role.send('Put filtering first.', 'rank');
  await role.serial;
  assert.equal(calls[0][0], 'turn/steer');
  assert.equal(calls[0][1].expectedTurnId, 't');
  assert.equal(message.ackAt, null);
  role.notify('item/started', { item: { type: 'userMessage', id: message.uuid, content: [{ type: 'text', text: message.text }] } });
  assert.ok(message.ackAt);
  role.notify('turn/completed', { turn: { id: 't', status: 'completed' } });
  assert.equal(role.atRest, true);
  role.send('Report status.', 'status');
  await role.serial;
  assert.equal(calls[1][0], 'turn/start');
  assert.deepEqual(calls[1][1].disabledPluginIds, ['optional']);
});

test('only the fixture is writable and the comparator receives no candidate files', () => {
  const l = { root: os.tmpdir(), profile: path.join(os.tmpdir(), 'profile'), plugin: path.join(os.tmpdir(), 'plugin'),
    candidate: path.join(os.tmpdir(), 'candidate'), template: path.join(os.tmpdir(), 'template') };
  const cwd = path.join(os.tmpdir(), 'fixture');
  const { permissions } = require('./gpt-profile.cjs');
  const policy = permissions(cwd, l, 'superpowers', true);
  assert.deepEqual(Object.entries(policy.filesystem).filter(([, v]) => v === 'write').map(([k]) => k), [cwd, path.join(cwd, '.git')].map(k => k.replaceAll('\\', '/')));
  assert.equal(policy.filesystem[l.candidate.replaceAll('\\', '/')], undefined);
  assert.equal(policy.network.enabled, false);
  assert.equal(Object.values(permissions(cwd, l, 'stock', false).filesystem).includes('write'), false);
  assert.ok(options(l, cwd, 'stock', 'id', false).args.includes('plugins'));
  assert.equal(inside(l.root, l.profile), true);
  assert.equal(inside(l.root, l.root + '-sibling'), false);
  assert.equal(argsFor('queue', ['superpowers', 'hybrid'], 2), true);
  assert.equal(argsFor('research', ['unknown'], 1), false);
});

test('the frozen walk and task CLI receive the same native Codex thread on research runs', () => {
  const env = { ...process.env, CODEX_THREAD_ID: 'native-research', CLAUDE_CODE_SESSION_ID: 'unrelated', CODEX_SESSION_ID: 'old' };
  const modulePath = path.join(__dirname, 'gpt-research-identity.cjs');
  const run = () => require('node:child_process').spawnSync(process.execPath, ['--require', modulePath, '-p',
    '[process.env.CODEX_SESSION_ID, process.env.CLAUDE_CODE_SESSION_ID].join("/")'], { env, encoding: 'utf8' });
  assert.equal(run().stdout.trim(), 'native-research/native-research');
  delete env.CODEX_THREAD_ID;
  assert.match(run().stderr, /requires a native Codex thread ID/);
});

test('installed CLI dependencies resolve to the pinned staging tree on repeat use', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-cli-layout-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const l = { template: path.join(root, 'template'), candidate: path.join(root, 'pinned') };
  const { candidateCliLayout } = require('./gpt-profile.cjs');
  fs.mkdirSync(path.join(l.template, '.claude'), { recursive: true });
  for (const name of ['checks', 'core']) fs.mkdirSync(path.join(l.candidate, name), { recursive: true });
  candidateCliLayout(l); candidateCliLayout(l);
  for (const name of ['checks', 'core']) assert.equal(fs.realpathSync(path.join(l.template, '.claude', name)), fs.realpathSync(path.join(l.candidate, name)));
});

test('an interrupted legacy arm has a lower-bound meter and no scored results', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-partial-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const response = { type: 'assistant', message: { id: 'once', usage: { input_tokens: 3, output_tokens: 5 } } };
  const result = { type: 'result', session_id: 'one', total_cost_usd: .02 };
  fs.writeFileSync(path.join(root, 'worker.events.jsonl'), [response, result, response, result].map(x => JSON.stringify(x)).join('\n'));
  const r = partial(root);
  assert.equal(r.meterComplete, false);
  assert.deepEqual([r.requests, r.tokens.total, r.estimatedUsd], [1, 8, .02]);
});
