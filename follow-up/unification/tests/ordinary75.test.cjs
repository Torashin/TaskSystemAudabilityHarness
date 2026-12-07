'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { lib, project, checkout, tar } = require('../drivers/materials.cjs');
const ordinary = require('../drivers/ordinary75.cjs');

const ctx = require('../drivers/private-tools.cjs').privateRuntime();
const load = name => require(path.join(ctx.e2e, name + '.cjs'));
const plan = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-008/queued.json'));
const archive = path.join(checkout, 'kept-data/2026-12-07-release-qualification.zip');
const saved = file => JSON.parse(execFileSync(tar, ['-xOf', archive, 'ordinary-v2/' + file], { encoding: 'utf8' }));

for (const submit of [false, true]) {
  test('ordinary coding grades ' + (submit ? 'the saved submission after a reader cut-off' : 'an empty worker') + ' on the frozen fixture', async () => {
    const profile = load('profile'), root = fs.mkdtempSync(path.join(profile.ROOT, 'u2-ordinary-dry-'));
    const member = 'ordinary-v2/fixtures/without-1/repo', original = path.join(root, member);
    execFileSync(tar, ['-xf', archive, '-C', root, member]);
    const base = profile.git(original, 'rev-list', '--max-parents=0', 'HEAD').trim();
    const seed = profile.git(original, 'rev-parse', base + '^{tree}').trim();
    const repo = path.join(root, 'repo'), log = path.join(root, 'logs');
    fs.mkdirSync(log);
    const sent = [];
    const s = {
      root, repo, log, tools: ctx.tools, load,
      start(name) {
        if (submit && name === 'reader') {
          this.stopReason = 'wall limit';
          throw Error(this.stopReason);
        }
        return { name, atRest: true };
      },
      send(role, text) {
        sent.push([role.name, text]);
        if (role.name !== 'worker') return;
        assert.equal(profile.git(repo, 'rev-parse', 'HEAD^{tree}').trim(), seed, 'all seeded paths and bytes');
        if (submit) for (const name of Object.keys(plan.jobs)) {
          for (const dir of ['src', 'test']) fs.cpSync(path.join(original, name, dir), path.join(repo, name, dir), { recursive: true });
        }
      },
      wait(ready, deadline) {
        if (deadline) assert.ok(Math.abs(deadline - Date.now() - 420000) < 1500, 'frozen worker deadline');
        return ready();
      },
      close(role) { role.exited = true; },
    };
    const { data, grade } = await ordinary.run(s);
    const prompts = [['worker', lib('gpt-four-way-workloads').prompt('ordinary')]];
    if (!submit) prompts.push(['reader', plan.reader]);
    assert.deepEqual(sent, prompts);
    assert.equal(ordinary.wallSeconds, 540);
    assert.equal(grade.gradeable, submit);
    assert.equal(grade.graderValid, true);
    assert.equal(grade.pass, submit ? null : false);
    assert.equal(grade.hiddenTotal, 75);
    assert.equal(grade.defectsTotal, 13);
    if (submit) {
      assert.equal(data.stop, 'wall limit');
      const originalJobs = saved('without-1.json').jobs;
      assert.deepEqual(data.jobs.map(j => j.grade.passed), originalJobs.map(j => j.passed));
      assert.deepEqual(grade.defects, saved('grade-without-1.json').defects);
    } else {
      assert.equal(grade.hiddenPassed, 0);
      assert.equal(grade.defectsCaught, 0);
    }
  });
}
