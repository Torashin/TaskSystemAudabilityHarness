'use strict';
// Code inherited from an upstream project. A fork may need a few call sites in an upstream file that
// was already over the size limit there, so such a file may grow; `finish` shows its size against
// upstream instead of refusing. The upstream branch is `git config harness.upstream <ref>` (local
// config, so the fork's diff with upstream stays clean), else a remote named `upstream`. Read from
// .git directly, like gitread.cjs, because Codex's Windows sandbox cannot start git.
const fs = require('node:fs');
const path = require('node:path');
const { gitDir, commonDir, resolveRef, headFiles } = require('./gitread.cjs');
const { countLines } = require('../task-system/file-size.js');

/** Branch names to try, from the repository's config text; [] when no upstream is set. */
function upstreamNames(config) {
  let section = '', chosen = null, remote = false;
  for (const line of config.split(/\r?\n/)) {
    const head = line.match(/^\s*\[\s*([^\]\s"]+)(?:\s+"([^"]*)")?\s*\]/);
    if (head) {
      section = head[1].toLowerCase() + (head[2] === undefined ? '' : ' ' + head[2]);
      if (section === 'remote upstream') remote = true;
    } else if (section === 'harness') chosen = (line.match(/^\s*upstream\s*=\s*(\S+)/i) || [])[1] || chosen;
  }
  if (chosen) return [chosen];
  return remote ? ['upstream/HEAD', 'upstream/main', 'upstream/master'] : [];
}

function commitOf(dir, name) {
  if (/^[0-9a-f]{40}$/.test(name)) return name;
  for (const ref of [name, 'refs/remotes/' + name, 'refs/heads/' + name, 'refs/tags/' + name]) {
    let value;
    try { value = resolveRef(dir, ref); } catch { continue; }
    return value.startsWith('ref:') ? commitOf(dir, value.slice(4).trim()) : value;
  }
  return null;
}

/** lines(rel): the file's line count on the upstream branch; 0 with no upstream, or a file not there. */
function upstreamLines(root) {
  let tree = null;
  try {
    const dir = gitDir(root);
    const names = upstreamNames(fs.readFileSync(path.join(commonDir(dir), 'config'), 'utf8'));
    const sha = names.map(name => commitOf(dir, name)).find(Boolean);
    if (sha) tree = headFiles(root, sha);
  } catch { tree = null; }
  return rel => {
    try { return tree && tree.files.has(rel) ? countLines(tree.read(rel)) : 0; } catch { return 0; }
  };
}

module.exports = { upstreamLines, upstreamNames };
