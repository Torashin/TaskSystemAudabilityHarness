'use strict';
// The skills part of an install, shared by the system-wide and isolated paths of tools/install.cjs:
// one catalogue per assistant, Claude's real synced folder, and what Codex shares of it.
const fs = require('node:fs');
const path = require('node:path');
const { CATALOG_FOLDER, catalogDir, skillCatalog, legacyUserSkills, exists } = require('./skill-catalogs.cjs');
const S = require('./synced-skills.cjs');
const { codexOnly, claudeOnly } = require('./skill-visibility.cjs');

/**
 * options: base (where harness-skill-catalog lives), source (the harness skills folder), providers,
 * extras ([name, folder] pairs, Superpowers), exclude, withhold (synced skill names Codex does not get),
 * legacy (folders that may hold an older catalogue), previous ({ claudeSkills, codexSkills }: the skills
 * links this install replaces, read for synced skills and Codex built-ins), backupDir (where a copy of
 * moved synced skills goes). Returns { claude, codex, undo }; claude and codex are the catalogue folders.
 */
function installCatalogs({ base, source, providers, extras = [], exclude = [], withhold = [], legacy = [], previous, backupDir }) {
  const undo = [], out = {};
  const user = legacyUserSkills(legacy);
  const root = path.join(base, CATALOG_FOLDER), fresh = !exists(root);
  const rollback = () => {
    while (undo.length) { try { undo.pop()(); } catch (error) { console.error('Rollback failed:', error.message); } }
    // A catalogue this call created goes again, unless synced skills are still in it.
    const kept = path.join(catalogDir(base, 'claude'), S.SYNCED);
    if (fresh && !(exists(kept) && fs.readdirSync(kept).length)) fs.rmSync(root, { recursive: true, force: true });
  };
  try {
    const claude = catalogDir(base, 'claude'), claudeSynced = path.join(claude, S.SYNCED);
    if (providers.includes('claude')) {
      undo.push(skillCatalog(source, claude, extras, exclude.concat(fs.readdirSync(source).filter(codexOnly)), user));
      undo.push(S.adoptSynced(claudeSynced, previous.claudeSkills.map(dir => S.previousFolder([dir], S.SYNCED)).filter(Boolean), backupDir));
      out.claude = claude;
    }
    if (providers.includes('codex')) {
      const codex = catalogDir(base, 'codex');
      undo.push(skillCatalog(source, codex, extras, exclude.concat(fs.readdirSync(source).filter(claudeOnly)), user));
      S.carryBuiltins(codex, previous.codexSkills);
      if (exists(claudeSynced)) S.shareSynced(claudeSynced, codex, withhold);
      out.codex = codex;
    }
  } catch (error) { rollback(); throw error; }
  return { ...out, undo: rollback };
}

module.exports = { installCatalogs };
