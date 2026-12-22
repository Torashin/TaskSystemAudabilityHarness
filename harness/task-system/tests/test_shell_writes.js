'use strict';
// Shell writes: the files a shell command writes reach the task gate as Write calls.
// Run: node --test task-system/tests/test_shell_writes.js
const [test, assert, fs, os, path] = ['node:test', 'node:assert/strict', 'node:fs', 'node:os', 'node:path'].map(require);
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const { shellWrites } = require(path.join(ROOT, 'tools/shell-writes.cjs'));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));

test('finds the files common shell and PowerShell writes target', () => {
  const cases = [
    ["Set-Content -LiteralPath a.js -Value 'module.exports = 1;' -NoNewline", ['a.js']],
    ["Set-Content -Value 'x' -Encoding utf8 b.py", ['b.py']],
    ["'x' | Out-File -FilePath \"c d.ts\"", ['c d.ts']],
    ['Add-Content src/e.js "line"', ['src/e.js']],
    ['echo hi > f.js 2>&1', ['f.js']],
    ['cat >> g.js <<\'EOF\'\nconst a = 1 > 2 ? h.js : 0;\nEOF\n', ['g.js']],
    ['printf x | tee -a i.js j.js', ['i.js', 'j.js']],
    ["sed -i 's/a/b/' k.js", ['k.js']],
    ['cp template.js l.js && mv m.tmp n.js', ['l.js', 'n.js']],
    ['Copy-Item a.js -Destination o.js', ['o.js']],
    ['New-Item -ItemType File -Path p.js -Value x', ['p.js']],
    ["[System.IO.File]::WriteAllText('q.js', 'x')", ['q.js']],
    ['powershell -NoProfile -Command "Set-Content r.js x"', ['r.js']],
  ];
  for (const [command, files] of cases) assert.deepEqual(shellWrites(command), files, command);
});

test('reads, discarded output, directories and variables are not writes', () => {
  for (const command of [
    'git status 2>/dev/null', 'node build.js > $null', 'Get-Content a.js', 'cat < in.js',
    'New-Item -ItemType Directory -Path src', 'git commit -m "a > b.js"', 'echo x > $target', 'cmd 2>&1',
  ]) assert.deepEqual(shellWrites(command), [], command);
  assert.deepEqual(shellWrites(['powershell', '-Command', 'Set-Content s.js x']), ['s.js']);
});

test('a cd moves the relative paths after it, and never hides a write', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'shell-cd-')), out = path.join(cwd, 'out');
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(path.join(cwd, 'sub', 'deeper'), { recursive: true }); fs.mkdirSync(out);
  const cases = [
    ['cd sub && echo x > a.js', [path.join('sub', 'a.js')]],
    ['cd -- sub && echo x > a.js', [path.join('sub', 'a.js')]],
    ['cd sub; cd deeper; echo x > a.js; cd ../..; echo x > b.js', [path.join('sub', 'deeper', 'a.js'), 'b.js']],
    [`cd "${out}" && cat > a.py <<'EOF'\nx = 1\nEOF`, [path.join(out, 'a.py')]],
    [`Set-Location -LiteralPath '${out}'; Set-Content a.js x`, [path.join(out, 'a.js')]],
    [`Set-Location -Path:${out}; Set-Content a.js x`, [path.join(out, 'a.js')]],
    ['mkdir new && cd new && echo x > a.js', [path.join('new', 'a.js')]],
    ['pushd sub; ls; popd; echo x > a.js', ['a.js']],
    ['Push-Location sub; Set-Content a.js x; Pop-Location; Set-Content b.js x', [path.join('sub', 'a.js'), 'b.js']],
    // A folder only the shell knows, or one that is not there: judged from the folder before it.
    ['cd "$(git rev-parse --show-toplevel)" && echo x > a.js', ['a.js']],
    ['cd "$REPO" && echo x > a.js', ['a.js']],
    ['$root = "x"; Set-Location $root; Set-Content a.js x', ['a.js']],
    ['cd - && echo x > a.js', ['a.js']],
    ['cd missing 2>/dev/null; echo x > a.js', ['a.js']],
    // Scratch work in the temp folder is not the project's.
    ['cd "$TMPDIR/x" && echo x > a.js', []],
    ['cd $env:TEMP; Set-Content a.js x', []],
    [`cd "$TMP" && echo x > "${path.join(out, 'b.js')}"`, [path.join(out, 'b.js')]],
    ['echo x > ~/a.js', [path.join(os.homedir(), 'a.js')]],
    ['cp a.js //nosuch.invalid/share/', ['//nosuch.invalid/share/']],
  ];
  for (const [command, files] of cases) assert.deepEqual(shellWrites(command, cwd).map(path.normalize), files.map(path.normalize), command);
  const bash = cwd.replace(/\\/g, '/').replace(/^([a-z]):/i, (_, drive) => '/' + drive.toLowerCase());
  if (process.platform === 'win32') assert.deepEqual(shellWrites(`cd ${bash}/out && echo x > a.js`, 'C:/').map(path.normalize), [path.join(out, 'a.js')]);
});

/** A repository with one changed code file, and a PreToolUse call into the dispatcher from it. */
function gated(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shell-writes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) spawnSync('git', args, { cwd: dir, env });
  fs.writeFileSync(path.join(dir, 'a.js'), 'const a = 1;\n');
  const call = (provider, tool_name, tool_input) => spawnSync(process.execPath, [path.join(ROOT, 'tools/dispatch.cjs'), provider, 'PreToolUse'], {
    input: JSON.stringify({ cwd: dir, session_id: 'shell-writes-' + path.basename(dir), tool_name, tool_input }), encoding: 'utf8', cwd: dir, env, windowsHide: true,
  });
  return { dir, call };
}

test('copying into a folder is judged by the copies, and never crashes', t => {
  const { dir, call } = gated(t);
  fs.mkdirSync(path.join(dir, 'lib'));
  for (const command of ['cp /tmp/report.docx .', 'cp /tmp/report.docx lib', 'Copy-Item report.docx -Destination .']) {
    const run = call('claude', 'Bash', { command });
    assert.equal(run.status, 0, command + ': ' + run.stderr);
  }
  const code = call('claude', 'Bash', { command: 'cp /tmp/b.js lib' });
  assert.match(code.stderr, /TASK GATE/);
  assert.match(code.stderr, /lib\/b\.js/);
});

test('a large document can be written; its content is not sent to the hooks', t => {
  const { dir, call } = gated(t);
  fs.writeFileSync(path.join(dir, 'manual.docx'), Buffer.alloc(9 * 1024 * 1024, 65));
  const run = call('claude', 'Bash', { command: 'cp /tmp/new.docx manual.docx' });
  assert.equal(run.status, 0, run.stderr);
});

test('a second code file written by a shell command is refused like an edit', t => {
  const { call } = gated(t);
  const codex = call('codex', 'Bash', { command: "Set-Content -LiteralPath b.js -Value 'x'" });
  assert.match(codex.stdout + codex.stderr, /TASK GATE/);
  const claude = call('claude', 'Bash', { command: 'echo x > c.js' });
  assert.equal(claude.status, 2, claude.stdout);
  assert.match(claude.stderr, /TASK GATE/);
  assert.equal(call('claude', 'Bash', { command: 'git status' }).status, 0);
});
