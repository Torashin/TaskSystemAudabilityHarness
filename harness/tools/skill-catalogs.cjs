'use strict';
// The per-assistant skills folders. Claude and Codex each get <base>/harness-skill-catalog/<assistant>: a
// real folder of links to the harness skills (and Superpowers). Claude's also holds the real
// `synced` folder the Claude app writes claude.ai skills into; Codex's holds its built-in `.system` skills
// and the synced skills Claude shares with it (see synced-skills.cjs).
const fs = require('node:fs');
const path = require('node:path');

const CATALOG_FOLDER = 'harness-skill-catalog';
const catalogDir = (base, provider) => path.join(base, CATALOG_FOLDER, provider);
const receiptOf = catalog => path.join(path.dirname(catalog), '.' + path.basename(catalog) + '-links.json');
const exists = file => Boolean(fs.lstatSync(file, { throwIfNoEntry: false }));

function removeLink(target) {
  try { fs.unlinkSync(target); } catch (error) {
    if (!fs.lstatSync(target).isSymbolicLink()) throw error;
    fs.rmdirSync(target);
  }
}

/** Links this installer made in a catalogue, as [name, source] pairs; a link the owner replaced is not listed. */
function managedSkillLinks(catalog) {
  const receipt = receiptOf(catalog);
  if (!fs.existsSync(receipt) || !fs.existsSync(catalog)) return [];
  const links = new Map(JSON.parse(fs.readFileSync(receipt, 'utf8')));
  return fs.readdirSync(catalog).filter(name => {
    const dir = path.join(catalog, name);
    return links.has(name) && fs.lstatSync(dir).isSymbolicLink() && fs.readlinkSync(dir) === links.get(name);
  }).map(name => [name, links.get(name)]);
}

/** Skills the owner added to a catalogue of the earlier layout (<root>/.combined-skills): [name, realpath]. */
function legacyUserSkills(roots) {
  const keep = [];
  for (const root of roots.filter(Boolean)) {
    const catalog = path.join(root, '.combined-skills'), receipt = path.join(root, '.combined-skill-links.json');
    if (!fs.existsSync(catalog) || !fs.existsSync(receipt)) continue;
    const links = new Map(JSON.parse(fs.readFileSync(receipt, 'utf8')));
    for (const name of fs.readdirSync(catalog)) {
      const dir = path.join(catalog, name);
      const managed = links.has(name) && fs.lstatSync(dir).isSymbolicLink() && fs.readlinkSync(dir) === links.get(name);
      if (!managed && !keep.some(([known]) => known === name) && fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) keep.push([name, fs.realpathSync(dir)]);
    }
  }
  return keep;
}

/**
 * Make one catalogue folder: links to every skill folder in `source` (except `exclude`, dot folders and
 * `synced`), plus `extras` and `user` as [name, folder] pairs. Links an earlier install made are replaced;
 * anything else already in the folder stays. A `user` link is the owner's, so the receipt leaves it out and
 * the next install leaves it alone. Returns a function that puts the earlier links back.
 */
function skillCatalog(source, catalog, extras = [], exclude = [], user = []) {
  const managed = fs.readdirSync(source).filter(name => !name.startsWith('.') && name !== 'synced' && !exclude.includes(name))
    .map(name => [name, path.join(source, name)]).filter(([, file]) => fs.statSync(file).isDirectory()).concat(extras);
  const names = managed.map(([name]) => name);
  fs.mkdirSync(catalog, { recursive: true });
  const earlier = managedSkillLinks(catalog);
  for (const [name] of earlier) removeLink(path.join(catalog, name));
  const made = [];
  const restore = () => {
    for (const name of made.splice(0)) removeLink(path.join(catalog, name));
    for (const [name, link] of earlier) if (!exists(path.join(catalog, name))) fs.symlinkSync(link, path.join(catalog, name), 'junction');
    fs.writeFileSync(receiptOf(catalog), JSON.stringify(earlier));
  };
  try {
    for (const [name, folder] of managed) {
      const target = path.join(catalog, name);
      if (names.indexOf(name) !== names.lastIndexOf(name) || user.some(([own]) => own === name)) throw new Error('Conflicting skill in profile: ' + name);
      // An install that was cut off before it wrote the receipt leaves its links behind.
      if (exists(target) && fs.lstatSync(target).isSymbolicLink() && path.resolve(fs.readlinkSync(target)) === path.resolve(folder)) continue;
      if (exists(target)) throw new Error('Conflicting skill in profile: ' + name);
      fs.symlinkSync(folder, target, 'junction');
      made.push(name);
    }
    for (const [name, folder] of user) {
      if (exists(path.join(catalog, name))) continue;
      fs.symlinkSync(folder, path.join(catalog, name), 'junction');
      made.push(name);
    }
    fs.writeFileSync(receiptOf(catalog), JSON.stringify(managed));
  } catch (error) { restore(); throw error; }
  return restore;
}

module.exports = { CATALOG_FOLDER, catalogDir, skillCatalog, managedSkillLinks, legacyUserSkills, removeLink, exists };
