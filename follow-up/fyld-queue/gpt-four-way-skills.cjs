'use strict';
const path = require('node:path');
const fs = require('node:fs');
const gp = require('./gpt-profile.cjs');

async function readSkillSetting(client) {
  const result = await client.call('config/read', { includeLayers: false });
  const list = result.config?.skills?.config ?? null;
  if (list !== null && !(Array.isArray(list) && list.every(s => typeof s.path === 'string' && typeof s.enabled === 'boolean'))) {
    throw new Error('Unexpected native skills.config schema');
  }
  return list;
}

const comparable = value => value === null ? 'null' : JSON.stringify(value.map(row => Object.fromEntries(Object.entries(row).sort(([a], [b]) => a.localeCompare(b)))));

async function apply(client, l, arm) {
  if (!l.four || !Object.hasOwn(l.four, 'fundedSkillSetting')) return;
  const original = l.four.fundedSkillSetting, installed = l.four.candidate.skillSetting;
  const target = arm === 'candidate' ? installed : original, current = await readSkillSetting(client);
  if (comparable(current) === comparable(target)) return;
  if (![comparable(original), comparable(installed)].includes(comparable(current))) throw new Error('Benchmark skills.config changed outside the study');
  await client.call('config/value/write', { keyPath: 'skills.config', value: target, mergeStrategy: 'replace', filePath: path.join(l.profile, 'config.toml') });
  if (comparable(await readSkillSetting(client)) !== comparable(target)) throw new Error('Native skills.config read-back differs from the requested setting');
}

async function withHome(l, home, configHome, operation) {
  const client = new gp.Client(gp.common, { cwd: home, env: { ...gp.environment(l), HOME: home, USERPROFILE: home, CODEX_HOME: configHome } });
  try { await client.initialize(); return await operation(client); } finally { await client.close(); }
}

async function verifyProduct(l, p) {
  const neutral = fs.mkdtempSync(path.join(l.root, 'four-way/product-project-'));
  return withHome(l, p.home, path.join(p.home, '.codex'), async client => {
    const skillSetting = await readSkillSetting(client);
    const found = (await client.call('skills/list', { cwds: [neutral], forceReload: true })).data[0].skills.filter(s => s.enabled && s.scope !== 'system');
    const { rows, valid } = require('./gpt-session.cjs').fourInventory({ ...l, four: { candidate: p } }, 'candidate', found);
    if (!valid) throw new Error('The actual installed candidate exposed ' + rows.length + ' matching/in-scope non-system skill candidates in a separate project: ' + rows.map(r => r.name).join(', '));
    return { skillSetting, installedNativeSkills: rows.map(s => ({ name: s.name, sha256: s.sha256 })) };
  });
}

const restore = l => withHome(l, l.root, l.profile, c => apply(c, l, 'stock'));
module.exports = { apply, readSkillSetting, restore, verifyProduct, withHome };
