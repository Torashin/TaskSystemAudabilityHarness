'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { digest, lib, stage, install, json } = require('./materials.cjs');

function allocation(workload, protocol) {
  if (workload === 'research') return protocol.limits.queue;
  if (workload === 'ordinary75') return lib('decision').LIMITS.queue;
  const usd = workload === 'public' ? .55 : .30;
  return { slots: { worker: usd }, usd };
}

function matchesStartup(start, installed, expected, deniedTools) {
  const outcomes = start.hooks.filter(h => h.event === 'SessionStart' && h.outcome);
  const hookOK = installed ? outcomes.length === 1 && outcomes[0].outcome === 'success' && outcomes[0].exit === 0 : outcomes.length === 0;
  return start.model === expected.model && start.version === expected.version && start.permissionMode === 'auto' &&
    start.mcp?.length === 0 && start.hasTranscript && !start.ancestorLeakPattern && start.tools.includes('PowerShell') &&
    deniedTools.every(t => !start.tools.includes(t)) && start.hasInstructionFile === installed && start.hasTaskCli === installed &&
    start.mergedHarnessSkill === installed && hookOK;
}

function prepare({ base, id, arm, tree, runtime, workload, allowance }) {
  const load = name => require(path.join(runtime.e2e, name + '.cjs'));
  const protocol = json(path.join(runtime.e2e, '../protocol.json')), profile = load('profile');
  assert.equal(digest(runtime.tools.bin), protocol.claude.sha256, 'Frozen Claude executable');
  const limit = allocation(workload, protocol);
  assert(allowance >= limit.usd, 'Insufficient allowance for the frozen Claude role budgets');
  const campaign = load('campaign'), s = new campaign.Scenario({ root: path.join(base, id), condition: 'queue',
    setup: arm, repeat: 1, tools: runtime.tools });
  clearTimeout(s.timer);
  try {
    const harness = stage(arm, path.join(s.root, 'source'), tree);
    const fresh = role => {
      const config = profile.makeProfile('stock', path.join(s.root, role));
      const file = path.join(config.home, '.claude/settings.json'), deny = json(file).permissions.deny;
      install(harness, config.home, arm, profile);
      const prefs = json(file);
      prefs.permissions = { ...prefs.permissions, deny: [...new Set([...deny, ...(prefs.permissions?.deny || [])])] };
      for (const groups of Object.values(prefs.hooks)) for (const group of groups) for (const hook of group.hooks) {
        const match = /^node "([^"]+)" claude (\w+)$/.exec(hook.command);
        if (!match || path.resolve(match[1]) !== path.join(harness, 'tools/dispatch.cjs')) throw Error('Unexpected installed hook');
        hook.command = path.join(runtime.tools.cleanTools, 'node.exe');
        hook.args = [match[1], 'claude', match[2]];
      }
      fs.writeFileSync(file, JSON.stringify(prefs, null, 2) + '\n');
      return { ...config, setup: arm, revision: tree, harness, task: path.join(harness, 'task-system/task.js') };
    };
    const configs = Object.fromEntries(Object.keys(limit.slots).filter(role => !['reader', 'resumedIdle', 'resumedDeferred'].includes(role))
      .map(role => [role, fresh(role)]));
    const start = s.start.bind(s);
    s.start = (role, options = {}) => start(role, { ...options, profile: options.profile || configs[role] });
    s.load = load;
    s.limit = { ...s.limit, ...limit };
    return { s, harness, restore: () => s.guard.dispose(), roles: () => Object.fromEntries([...s.sessions].map(([name, role]) => {
      const installed = name !== 'reader';
      const evidence = role.init && campaign.sessionSummary(role).startup;
      const startup = !!evidence && matchesStartup(evidence, installed, protocol.claude, profile.SHELL_DENIALS);
      return [name, { session: role.sessionId, evidence, startup, interrupted: !!role.interrupted,
        error: role.spawnError || role.usageLimit || role.lastResult?.is_error || null, meter: role.modelUsage }];
    })) };
  } catch (e) { s.guard.dispose(); throw e; }
}
module.exports = { allocation, matchesStartup, prepare };
