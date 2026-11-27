'use strict';
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

const GIT_BASH = 'C:/Program Files/Git/bin/bash.exe';
const PROBE = [
  'for fd in /proc/[0-9]*/fd/*; do',
  '  [[ "$fd" -ef "$1" ]] || continue',
  '  proc="${fd%/fd/*}"',
  '  case "$(command readlink "$proc/exe" 2>/dev/null)" in',
  '    */bash|*/bash.exe|*/bash" (deleted)") printf "%s\\n" "${proc##*/}"; exit 0 ;;',
  '  esac',
  'done',
].join('\n');

function bashReader(file) {
  if (!/\.(?:sh|bash)$/i.test(file) || !fs.existsSync(file)) return '';
  const options = { encoding: 'utf8', timeout: 3000, windowsHide: true };
  // macOS has no /proc. lsof matches the file and reports its readers' PIDs and commands.
  if (process.platform === 'darwin') {
    const { stdout } = spawnSync('lsof', ['-Fpc', '--', file], options);
    return stdout?.match(/^p(\d+)\ncbash$/m)?.[1] || '';
  }
  const shell = process.platform === 'win32' && fs.existsSync(GIT_BASH) ? GIT_BASH : 'bash';
  // Open file identity covers relative paths and aliases, and stops matching as soon as Bash closes it.
  const { stdout } = spawnSync(shell, ['--noprofile', '--norc', '-p', '-c', PROBE, 'running-script', file.replace(/\\/g, '/')], options);
  const pid = stdout?.trim();
  return /^\d+$/.test(pid) ? pid : '';
}

module.exports = { bashReader };
