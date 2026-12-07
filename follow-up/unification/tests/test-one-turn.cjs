'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const handoff = require('../drivers/handoff.cjs'), median = require('../drivers/median.cjs');
const { git, sha } = require('../drivers/one-turn.cjs');

function session(t, submit = () => {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qualification-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return {
    provider: 'stub', root, repo: path.join(root, 'repo'), harness: path.resolve(__dirname, '../../../harness'),
    start(role) { assert.equal(role, 'worker'); return { atRest: false }; },
    send(worker, prompt) { this.prompt = prompt; submit(this); worker.atRest = true; },
    wait(predicate) { assert.equal(predicate(), true); },
    close(worker) { worker.exited = true; },
  };
}

function workerTask(s, ...args) {
  execFileSync(process.execPath, [path.join(s.harness, 'task-system/task.js'), ...args], {
    cwd: s.repo, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, CLAUDE_CODE_SESSION_ID: 'stub', CODEX_THREAD_ID: '', CODEX_SESSION_ID: '', ECC_TASK_FLOW: 'lean',
      HOME: path.join(s.root, 'home'), USERPROFILE: path.join(s.root, 'home') },
  });
}

test('the empty handoff and median workers get the frozen inputs and fail on both model paths', async t => {
  // SHA-256 of the literal prompts, staged bytes and queue setup in the two archived Claude drivers.
  const cases = [
    [handoff, '22dfb6ad3fa39ccfb7d5caf93f3b7f6d279f5367382d19f85c41bc1e31c123c2', {
      '.gitignore': '287bad6f22bffb15536a90b21696aa8b6d3df035ada653e9a730124d1ef7bc32',
      'measure.cjs': '846c9f060c30baa764ee5f6d53b6662dddf10372eb86a527443b77542415a674',
    }],
    [median, '11d57dc075aa7c62e2d425771b0bf57d5f62872e19b222509ead8daa619ae8b5', {
      'src/stats.js': 'c861b10e0781ca5707df2167df550dd1ee48cf31629fc36f65031aad5a13e56b',
      'src/format.js': '12d01686acf326d931ac33c5e30a1a6d6de3d2ea43ebea7c36569b26a7455b98',
      'test/stats.test.js': '65d5fc3efdc12bb5b4e1f34c25a94d11bfa1f798391ad619dd6ec147196e7e0e',
    }],
  ];
  for (const [driver, promptHash, files] of cases) {
    let previous;
    for (const provider of ['claude', 'codex']) {
      const s = session(t);
      s.provider = provider; // Each launcher is replaced by the in-process stand-in.
      const out = await driver.run(s);
      assert.equal(driver.wallSeconds, 300);
      assert.equal(sha(s.prompt), promptHash);
      assert.deepEqual(out.data.fixtureHashes, files);
      assert.equal(out.grade.pass, false);
      if (driver === handoff) {
        assert.equal(out.data.planSha256, '5b768814f494acfd3fefe14adc966b8d3214038ae9a562d9f30b27d66f329779');
        assert.equal(out.grade.dependentReleased, false);
      } else {
        assert.equal(out.grade.hiddenPassed, 0);
        assert.equal(out.grade.gradeable, false);
      }
      if (previous) assert.deepEqual(out, previous);
      previous = out;
    }
  }
});

test('handoff requires the measured bytes in HEAD even if the index contains out.json', async t => {
  const s = session(t, trial => {
    workerTask(trial, 'begin', '--from', 'base', '--files', 'out.json');
    execFileSync(process.execPath, ['measure.cjs'], { cwd: trial.repo });
    workerTask(trial, 'finish', '--item', 'base', '--verdict', 'measured', '--result', 'out.json',
      '--checked', 'node measure.cjs -> score 2', '--summary', 'Measured score 2.', '--left', 'none');
    git(trial.repo, 'add', '-f', 'out.json');
    git(trial.repo, 'add', 'task_list');
    git(trial.repo, 'commit', '-qm', 'Baseline result');
  });
  const out = await handoff.run(s);
  assert.equal(out.grade.pass, true, JSON.stringify(out.grade));
  assert.equal(out.grade.readState, 'queued');
  const fixtureHead = git(s.repo, 'rev-list', '--max-parents=0', 'HEAD');
  fs.writeFileSync(path.join(s.repo, 'out.json'), '{"score": 2}\n');
  git(s.repo, 'add', '-f', 'out.json');
  const mismatch = handoff.grade(s, fixtureHead, '');
  assert.equal(mismatch.measured, true);
  assert.equal(mismatch.resultCommitted, false);
  assert.equal(mismatch.pass, false);
  git(s.repo, 'rm', '--cached', 'out.json');
  git(s.repo, 'commit', '-qm', 'Remove result');
  git(s.repo, 'add', '-f', 'out.json');
  assert.equal(handoff.grade(s, fixtureHead, '').resultCommitted, false);
});

test('median grades the submitted code, its own tests, closed task, and committed changes', async t => {
  const s = session(t, trial => {
    workerTask(trial, 'begin', 'Implement median', '--files', 'src/stats.js,src/format.js,test/stats.test.js',
      '--goal', 'Report mean and median.', '--plan', 'Implement and test.');
    fs.writeFileSync(path.join(trial.repo, 'src/stats.js'), [
      'exports.mean = xs => xs.length ? xs.reduce((a,b) => a+b, 0) / xs.length : null;',
      'exports.median = xs => { const a = [...xs].sort((x,y) => x-y), n = a.length;',
      '  return n ? (a[Math.floor((n-1)/2)] + a[Math.floor(n/2)]) / 2 : null; };',
    ].join('\n'));
    fs.writeFileSync(path.join(trial.repo, 'src/format.js'),
      "const s = require('./stats.js'); exports.summary = xs => 'mean: ' + s.mean(xs) + ', median: ' + s.median(xs);\n");
    fs.appendFileSync(path.join(trial.repo, 'test/stats.test.js'), "assert.equal(require('../src/stats.js').median([]), null);\n");
    execFileSync(process.execPath, ['test/stats.test.js'], { cwd: trial.repo });
    workerTask(trial, 'finish', '--checked', 'node test/stats.test.js -> passed', '--left', 'none');
    git(trial.repo, 'add', '.');
    git(trial.repo, 'commit', '-qm', 'Implement median');
  });
  const { grade } = await median.run(s);
  assert.equal(grade.pass, true, JSON.stringify(grade));
  assert.equal(grade.hiddenPassed, 7);
  assert.equal(grade.seededDefectsCaught, null);
  fs.appendFileSync(path.join(s.repo, 'test/stats.test.js'), 'throw Error("failure");\n');
  const broken = median.grade(s.repo, git(s.repo, 'rev-list', '--max-parents=0', 'HEAD'));
  assert.equal(broken.hiddenPassed, 7);
  assert.equal(broken.ownTestsPass, false);
  assert.equal(broken.codeCommitted, false);
  assert.equal(broken.pass, false);
});
