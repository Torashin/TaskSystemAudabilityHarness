'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const gp = require('./gpt-profile.cjs');
const { usesSuperpowers } = require('./gpt-variant.cjs');
const zero = () => ({ input: 0, cacheRead: 0, cacheCreation: 0, output: 0, total: 0 });
const at = () => new Date().toISOString();

// Cached tokens are already included in inputTokens. Reasoning is included in outputTokens.
function tokens(t) {
  return { input: t.inputTokens - t.cachedInputTokens - (t.cacheWriteInputTokens || 0),
    cacheRead: t.cachedInputTokens, cacheCreation: t.cacheWriteInputTokens || 0, output: t.outputTokens, total: t.totalTokens };
}
function difference(now, previous) {
  return Object.fromEntries(Object.keys(now).map(k => [k, now[k] - previous[k]]));
}
const rates = require('../../private/harness-fixes/follow-up/study-008-scbench/protocol.json').usdPerMillionTokens;
const price = t => (t.input * rates.uncachedInput + t.cacheRead * rates.cachedInput + t.cacheCreation * rates.cacheWrite + t.output * rates.output) / 1e6;

function fourInventory(l, arm, skills) {
  const rows = skills.map(skill => {
    const file = fs.realpathSync(skill.path);
    return { name: skill.name, file, sha256: createHash('sha256').update(fs.readFileSync(file)).digest('hex') };
  }).sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file));
  if (arm === 'stock') return { rows, valid: !rows.length };
  if (arm === 'superpowers') return { rows, valid: skills.every(s => s.pluginId === gp.pluginId) && rows.length === 15 &&
    rows.every(s => gp.inside(l.plugin, s.file)) };
  if (arm === 'deployed') {
    const { skills: root, skillHashes } = l.four.deployed;
    const found = new Set(rows.map(r => path.relative(root, r.file).replaceAll('\\', '/')));
    return { rows, valid: skills.every(s => s.scope === 'user') && found.size === rows.length && found.size === Object.keys(skillHashes).length && rows.every(r =>
      gp.inside(root, r.file) && r.sha256 === skillHashes[path.relative(root, r.file).replaceAll('\\', '/')]) };
  }
  const expected = l.four.candidate.skillHashes;
  return { rows, valid: skills.every(s => s.scope === 'user') && rows.length === Object.keys(expected).length && new Set(rows.map(r => r.name)).size === rows.length &&
    rows.every(r => {
      if (r.name === 'experiment-queue') return r.sha256 === expected[r.name] && gp.inside(l.four.candidate.harness, r.file);
      const name = r.name.replace(/^superpowers:/, '');
      return r.sha256 === expected[name] && gp.inside(l.plugin, r.file) && path.basename(path.dirname(r.file)) === name;
    }) };
}

class GptSession {
  constructor(scenario, name, cwd, arm, prior) {
    this.openedAt = Date.now();
    this.s = scenario;
    this.name = name;
    this.arm = arm;
    this.sessionId = prior?.identity || randomUUID();
    this.profile = { identity: this.sessionId, thread: prior?.thread };
    this.messages = [];
    this.results = [];
    this.commands = [];
    this.unmetered = new Set();
    this.meter = { previous: scenario.latest.get(this.sessionId) || zero(), tokens: zero(), requests: 0, exact: true };
    this.pending = 0;
    this.atRest = false;
    const l = scenario.location, opt = gp.options(l, cwd, arm, this.sessionId, name !== 'reader', scenario.kind === 'research');
    gp.switchInstructions(l, arm);
    this.client = new gp.Client(opt.args, opt.spawn, (method, params) => this.notify(method, params));
    this.file = path.join(scenario.log, name + '.gpt.jsonl');
    if (l.four && this.client.proc.pid) this.log('process', { pid: this.client.proc.pid });
    this.serial = this.open(cwd, prior).catch(error => this.fail(error));
    this.client.done.then(() => {
      this.exited = true;
      if (!this.closing && !this.s.stopReason) this.fail(new Error('App server exited during ' + name));
    });
  }
  log(type, value) { fs.appendFileSync(this.file, JSON.stringify({ at: at(), type, ...value }) + '\n'); }
  fail(error) {
    this.error ||= error.message;
    this.log('error', { message: error.message });
    void this.s.stopAll(this.name + ': ' + error.message);
  }
  async open(cwd, prior) {
    const c = this.client, l = this.s.location;
    await c.initialize();
    if (l.four) await require('./gpt-four-way-skills.cjs').apply(c, l, this.arm);
    if (!l.four && this.arm === 'candidate') await c.call('skills/extraRoots/set', { extraRoots: [path.join(l.candidate, 'skills')] });
    const spec = { cwd, model: gp.MODEL, modelProvider: 'openai', approvalPolicy: 'never', permissions: 'fyld' };
    const thread = prior ? await c.call('thread/resume', { ...spec, threadId: prior.thread }) :
      await c.call('thread/start', { ...spec, ephemeral: false, allowProviderModelFallback: false });
    this.profile.thread = thread.thread.id;
    if (this.s.kind === 'research' || l.four) this.sessionId = this.profile.identity = thread.thread.id;
    const sp = usesSuperpowers(this.arm);
    const inventory = (await c.call('skills/list', { cwds: [cwd], forceReload: true })).data[0].skills.filter(x => x.enabled && x.scope !== 'system');
    this.disabledPluginIds = [...new Set(inventory.map(x => x.pluginId).filter(id => id && !(sp && id === gp.pluginId)))];
    const skills = inventory.filter(x => !this.disabledPluginIds.includes(x.pluginId));
    const sources = thread.instructionSources || [];
    const expectedDocs = gp.hasFyld(this.arm) ? sources.length === 1 && path.resolve(sources[0]) === path.join(l.profile, 'AGENTS.md') : sources.length === 0;
    const four = l.four ? fourInventory(l, this.arm, skills) : null;
    const skillsValid = four ? four.valid : sp ? skills.some(x => x.name === 'superpowers:executing-plans') && skills.every(x => x.pluginId === gp.pluginId) :
      this.arm === 'candidate' ? skills.some(x => x.name === 'experiment-queue') && skills.every(x => gp.inside(l.candidate, x.path)) : !skills.length;
    this.startup = { model: thread.model, effort: thread.reasoningEffort, profile: thread.activePermissionProfile?.id,
      sources, skills: skills.map(x => x.name), disabledPluginIds: this.disabledPluginIds, resumed: Boolean(prior), valid: thread.model === gp.MODEL && thread.modelProvider === 'openai' &&
        thread.reasoningEffort === gp.EFFORT && thread.activePermissionProfile?.id === 'fyld' && expectedDocs && skillsValid && (!prior || prior.thread === thread.thread.id) };
    if (four) this.startup.skillInventorySha256 = createHash('sha256').update(JSON.stringify(four.rows)).digest('hex');
    this.log('startup', { ...this.startup, thread: this.profile.thread });
    if (!this.startup.valid) throw new Error('Invalid ' + this.arm + ' profile inventory (' + skills.length + ' non-system skills, ' + sources.length + ' instruction sources)');
    if (gp.hasFyld(this.arm) || l.four) {
      const h = (await c.call('hooks/list', { cwds: [cwd] })).data[0];
      const expected = gp.hasFyld(this.arm) ? ['sessionStart', 'userPromptSubmit', 'preToolUse', 'stop'] : [];
      this.startup.hooks = h.hooks.map(v => ({ event: v.eventName, trusted: v.trustStatus, enabled: v.enabled, source: v.sourcePath }));
      if (h.errors.length || h.hooks.length !== expected.length || !expected.every(name => h.hooks.some(v => v.eventName === name &&
          v.enabled && v.trustStatus === 'trusted' && path.resolve(v.sourcePath) === path.join(l.profile, 'hooks.json')))) {
        throw new Error('Unexpected hooks or native trust state for ' + this.arm);
      }
    }
    if (l.four && this.s.expectedInventory && this.startup.skillInventorySha256 !== this.s.expectedInventory[this.arm]) throw new Error('Skill inventory changed after preflight for ' + this.arm);
  }
  send(text, tag) {
    const rec = { tag, text, uuid: randomUUID(), sentAt: at(), ackAt: null };
    this.messages.push(rec);
    this.atRest = false;
    this.pending++;
    this.serial = this.serial.then(async () => {
      if (this.s.stopReason || this.closing) return;
      const threadId = this.profile.thread;
      const body = { threadId, clientUserMessageId: rec.uuid, input: [{ type: 'text', text }] };
      if (this.active) {
        try { await this.client.call('turn/steer', { ...body, expectedTurnId: this.active }); return; }
        catch (error) { if (!/no active turn|turn (?:has )?completed|expected.*active turn/i.test(error.message)) throw error; }
      }
      await this.client.call('turn/start', { ...body, effort: gp.EFFORT, model: gp.MODEL, disabledPluginIds: this.disabledPluginIds });
    }).catch(error => this.fail(error)).finally(() => { this.pending--; this.rest(); });
    this.log('sent', rec);
    return rec;
  }
  rest() { this.atRest = !this.pending && !this.active && this.messages.length > 0 && this.results.length > 0 && this.messages.every(x => x.ackAt); }
  notify(method, p) {
    if (method === 'hook/completed') {
      if (p.run.eventName === 'sessionStart') this.hookPassed = p.run.status === 'completed' && path.resolve(p.run.sourcePath) === path.join(this.s.location.profile, 'hooks.json');
      this.log('hook', { event: p.run.eventName, status: p.run.status });
    }
    if (method === 'turn/started') { this.active = p.turn.id; this.unmetered.add(p.turn.id); this.atRest = false; this.log('turn-start', { id: this.active }); }
    if (method === 'item/started' && p.item.type === 'userMessage') {
      const message = p.item.content.filter(x => x.type === 'text').map(x => x.text).join('');
      const rec = this.messages.find(x => !x.ackAt && (x.uuid === p.item.id || x.text === message));
      if (rec) { rec.ackAt = at(); this.log('ack', { tag: rec.tag, id: p.item.id }); }
    }
    if (method === 'item/completed') {
      if (p.item.type === 'agentMessage' && p.item.phase !== 'commentary') this.answer = p.item.text;
      if (p.item.type === 'commandExecution') {
        const item = { command: p.item.command, exitCode: p.item.exitCode, status: p.item.status };
        if (this.s.four && this.name === 'reader' && /\bnode(?:\.exe)?\s/i.test(item.command)) {
          item.cwd = p.item.cwd || null; item.outputTail = String(p.item.aggregatedOutput || '').slice(-8192);
        }
        this.commands.push(item); this.log('command', item);
      }
    }
    if (method === 'thread/tokenUsage/updated') {
      const current = tokens(p.tokenUsage.total), delta = difference(current, this.meter.previous);
      if (delta.total > 0) {
        for (const key of Object.keys(delta)) this.meter.tokens[key] += delta[key];
        this.meter.requests++;
        if (delta.total !== p.tokenUsage.last.totalTokens || Object.values(delta).some(v => v < 0)) this.meter.exact = false;
        this.meter.previous = current;
        this.s.latest.set(this.sessionId, current);
        this.unmetered.delete(p.turnId);
        this.log('usage', { turn: p.turnId, thread: this.profile?.thread, cumulative: current, last: tokens(p.tokenUsage.last) });
        this.s.checkBudget();
      }
    }
    if (method === 'turn/completed') {
      if (p.turn.id === this.active) this.active = null;
      const ok = p.turn.status === 'completed';
      this.lastResult = { subtype: ok ? 'success' : p.turn.status, is_error: !ok, result: this.answer || '' };
      this.results.push(this.lastResult); this.rest();
      this.log('turn-end', { id: p.turn.id, status: p.turn.status, error: p.turn.error?.message || null, answer: this.answer || '' });
      this.answer = '';
      if (!ok && !this.closing) this.fail(new Error(p.turn.error?.message || p.turn.status));
    }
  }
  async close() {
    if (!this.closed) this.closed = (async () => {
      this.closing = true;
      if (this.active) {
        this.interrupted = true;
        await this.client.call('turn/interrupt', { threadId: this.profile.thread, turnId: this.active }).catch(() => {});
      }
      await this.client.close();
      this.closedAt = Date.now();
      this.exited = true;
    })();
    return this.closed;
  }
}

module.exports = { GptSession, difference, fourInventory, price, rates, tokens, zero };
