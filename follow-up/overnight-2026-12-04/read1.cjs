'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fixture = require('../../kept-data/2026-12-04-read1.json');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

async function recordingCards(s) {
  const movie = Buffer.from(fixture.video.base64, 'base64');
  if (sha(movie) !== fixture.video.sha256) throw new Error('Changed READ1 video');
  fs.mkdirSync(s.repo, {recursive:true});
  const git = (...args) => execFileSync('git', args, {cwd:s.repo, encoding:'utf8', windowsHide:true});
  git('init','-q');
  for (const [rel, body] of Object.entries(fixture.files)) {
    const dest = path.join(s.repo,rel);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,body);
  }
  for (const rel of fixture.video.paths) fs.writeFileSync(path.join(s.repo,rel),movie);
  git('add','--','.');
  git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','Recording exports');
  const base = git('rev-parse','HEAD').trim();
  const worker = s.start('worker');
  s.send(worker,fixture.prompt,'recording inventory');
  await s.wait(() => worker.atRest || worker.exited);
  await s.close(worker);
  // The handover and full turn log remain available to the independent grader.
  return {read1:true, promptSha256:sha(fixture.prompt), base, answer:worker.lastResult?.result || '',
    changed:git('diff','--name-status',base), untracked:git('ls-files','--others','--exclude-standard')};
}
module.exports = {recordingCards};
