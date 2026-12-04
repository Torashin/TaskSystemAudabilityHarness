'use strict';
// Read effective skill paths and native trust without starting a model turn.
const path = require('node:path');
const fs = require('node:fs');
const stage = path.resolve(__dirname, '../../private', process.argv[2] || 'overnight-2026-12-04');
const gp = require(path.join(stage, 'gpt-profile.cjs'));
const profiles = require(path.join(stage, 'gpt-four-way-profile.cjs'));
const settings = require(path.join(stage, 'gpt-four-way-skills.cjs'));
async function main() {
  const l = gp.location(), result = {};
  profiles.load(l);
  try {
    for (const arm of ['stock', 'deployed', 'candidate']) {
      profiles.activate(l, arm);
      const cwd = gp.hasFyld(arm) ? l.four[arm].home : l.root;
      const opt = gp.options(l, cwd, arm, 'review', false);
      const client = new gp.Client(opt.args, opt.spawn);
      try {
        await client.initialize();
        await settings.apply(client, l, arm);
        const h = (await client.call('hooks/list', {cwds:[cwd]})).data[0];
        const s = (await client.call('skills/list', {cwds:[cwd], forceReload:true})).data[0];
        const user = s.skills.filter(v => v.enabled && v.scope !== 'system');
        result[arm] = { hooks:h.hooks.map(v => ({event:v.eventName, trust:v.trustStatus, command:v.command, source:v.sourcePath})), errors:h.errors, skills:user.length,
          extra:user.filter(v => v.name === 'artifact-emulator').map(v => ({path:v.path, scope:v.scope})) };
      } finally { await client.close(); }
    }
  } finally { profiles.activate(l, 'stock'); await settings.restore(l); }
  fs.writeFileSync(path.join(stage,'native-inspection.json'), JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
}
main().catch(e => {console.error(e.message); process.exitCode = 1;});
