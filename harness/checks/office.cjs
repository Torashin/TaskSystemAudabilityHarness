'use strict';
// Reads Word, Excel and PowerPoint files well enough for a script to report, at the end of a task,
// damage a person would otherwise find by eye. No dependencies: an Office file is a zip of XML.
const { inflateRawSync } = require('node:zlib');

const OFFICE = /\.(docx|docm|xlsx|xlsm|pptx)$/i;
const BROKEN = /Error!\s+(?:Reference source|Bookmark|No text|Not a valid|Unknown|Hyperlink reference)/gi;
const TAG = /<(\/?)([^\s/>]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g;
const TRACKED = /^w:(?:ins|del|moveFrom|moveTo|cellIns|cellDel|cellMerge|\w+Change|numberingChange)$/;
// Why: an identifier such as AB-111, v2.5 or ABC123 is not a quantity, but sub-10 and 10-20 are.
const NUMBER = /(?<![\p{L}\p{N}_]|\p{N}\.|\p{Lu}[\p{L}\p{N}_]*(?:[-‑]\p{N}+)*[-‑])[+\-−]?(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?%?/gu;

const decode = s => s.includes('&') ? s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (all, e) => e[0] === '#'
  ? String.fromCodePoint(Number(e[1].toLowerCase() === 'x' ? '0' + e.slice(1) : e.slice(1)))
  : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()]) : s;
const attr = (attrs, name) => { const m = attrs.match(new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')')); return m ? decode(m[1] ?? m[2]) : undefined; };

/** Entry names mapped to readers, so that images are never inflated. */
function openZip(buffer) {
  let end = buffer.length - 22;
  const floor = Math.max(0, end - 0xffff);
  while (end >= floor && buffer.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < floor) throw new Error('no zip directory');
  const entries = new Map();
  let at = buffer.readUInt32LE(end + 16);
  for (let left = buffer.readUInt16LE(end + 10); left > 0; left--) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error('damaged zip directory');
    const flags = buffer.readUInt16LE(at + 8), method = buffer.readUInt16LE(at + 10), size = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28), local = buffer.readUInt32LE(at + 42);
    entries.set(buffer.toString('utf8', at + 46, at + 46 + nameLength), () => {
      if (flags & 1 || (method !== 0 && method !== 8)) throw new Error('encrypted or unsupported entry');
      const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
      if (start + size > buffer.length) throw new Error('entry cut short');
      const data = buffer.subarray(start, start + size);
      return (method ? inflateRawSync(data) : data).toString('utf8');
    });
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  return entries;
}

/** Walk one Word or PowerPoint part, adding its text (tracked changes accepted) and counts to `out`. */
function walk(xml, out) {
  const open = [], paragraphs = [], runs = [];
  let skip = 0, old = 0, fallback = 0, carry = null;
  const blank = () => ({ text: '', bold: false, joined: false, list: null });
  const add = (text, bold) => {
    const p = paragraphs[paragraphs.length - 1];
    if (!p || skip) return;
    if (bold !== p.bold && /\p{L}$/u.test(p.text) && /^\p{L}/u.test(text)) out.splitBold++;
    p.text += text;
    p.bold = bold;
  };
  const emit = p => {
    if (p.list && p.list !== '0') out.lists.add(p.list);
    if (p.text.trim()) out.paragraphs.push(p.text);
  };
  for (const [, closing, name, attrs, empty, raw] of xml.matchAll(TAG)) {
    if (raw !== undefined) {
      const inside = open[open.length - 1];
      if (inside === 'w:t' || inside === 'a:t' || inside === 'm:t') add(decode(raw), runs.length ? runs[runs.length - 1].bold : false);
      continue;
    }
    const removes = name === 'w:del' || name === 'w:moveFrom' || name === 'mc:Fallback' || (name === 'a:fld' && attr(attrs, 'type') === 'slidenum');
    if (closing) {
      open.pop();
      if (removes) skip--;
      if (name === 'mc:Fallback') fallback--;
      if (name.endsWith('Change')) old--;
      if (name === 'w:r') runs.pop();
      if (name === 'w:p' || name === 'a:p') {
        const p = paragraphs.pop();
        // Why: accepting a deleted paragraph mark joins this text to the next paragraph.
        if (p.joined) carry = p; else emit(p);
      }
      continue;
    }
    const parent = open[open.length - 1], p = paragraphs[paragraphs.length - 1];
    if (!fallback && TRACKED.test(name)) {
      const author = attr(attrs, 'w:author');
      if (author !== undefined) out.authors.set(author, (out.authors.get(author) || 0) + 1);
    }
    if (p && !skip && !old) {
      if (parent === 'w:rPr' && open[open.length - 2] === 'w:pPr' && (name === 'w:del' || name === 'w:moveFrom')) p.joined = true;
      else if (name === 'w:numId' && parent === 'w:numPr') p.list = attr(attrs, 'w:val');
      else if (name === 'w:b' && parent === 'w:rPr' && open[open.length - 2] === 'w:r') runs[runs.length - 1].bold = !/^(?:0|false|off)$/.test(attr(attrs, 'w:val'));
    }
    if ((parent === 'w:r' && /^w:(?:tab|br|cr)$/.test(name)) || name === 'a:br' || (name === 'a:tab' && parent !== 'a:tabLst')) add(' ', p ? p.bold : false);
    if (parent === 'w:r' && name === 'w:noBreakHyphen') add('-', runs[runs.length - 1].bold);
    if (empty) continue;
    open.push(name);
    if (removes) skip++;
    if (name === 'mc:Fallback') fallback++;
    if (name.endsWith('Change')) old++;
    if (name === 'w:r') runs.push({ bold: false });
    if (name === 'w:p' || name === 'a:p') {
      const next = blank();
      if (carry && !skip) { next.text = carry.text; next.bold = carry.bold; carry = null; }
      paragraphs.push(next);
    }
  }
  if (carry) emit(carry);
}

const textOf = xml => Array.from(xml.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([^<]*)<\/(?:\w+:)?t>/g), m => decode(m[1])).join('');

function readCells(part, out) {
  const shared = Array.from(part('xl/sharedStrings.xml').matchAll(/<(?:\w+:)?si(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?si>/g), m => textOf(m[1]));
  const targets = new Map(Array.from(part('xl/_rels/workbook.xml.rels').matchAll(/<(?:\w+:)?Relationship\s([^>]*)>/g), m => [attr(m[1], 'Id'), attr(m[1], 'Target')]));
  for (const [, sheet] of part('xl/workbook.xml').matchAll(/<(?:\w+:)?sheet\s([^>]*)>/g)) {
    const target = targets.get(attr(sheet, 'r:id'));
    if (!target) continue;
    const xml = part(target.startsWith('/') ? target.slice(1) : 'xl/' + target);
    for (const [, attrs, body] of xml.matchAll(/<(?:\w+:)?c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      if (!body) continue;
      const type = attr(attrs || '', 't'), cached = body.match(/<(?:\w+:)?v(?:\s[^>]*)?>([^<]*)</);
      const value = type === 'inlineStr' ? textOf(body) : !cached ? '' : type === 's' ? shared[Number(cached[1])] || '' : decode(cached[1]);
      if (value !== '') out.paragraphs.push(`${attr(sheet, 'name')}!${attr(attrs || '', 'r') || ''} ${value}`);
    }
  }
}

function readOffice(buffer, name) {
  const kind = (String(name).match(OFFICE) || [])[1]?.toLowerCase();
  const out = { paragraphs: [], authors: new Map(), lists: new Set(), splitBold: 0 };
  let comments = 0;
  try {
    const zip = openZip(buffer);
    const part = entry => zip.has(entry) ? zip.get(entry)() : '';
    const main = { docx: 'word/document.xml', docm: 'word/document.xml', xlsx: 'xl/workbook.xml', xlsm: 'xl/workbook.xml', pptx: 'ppt/presentation.xml' }[kind];
    if (!zip.has(main)) throw new Error('main part missing');
    if (kind === 'xlsx' || kind === 'xlsm') readCells(part, out);
    else if (kind === 'pptx') {
      const number = entry => Number(entry.match(/(\d+)\.xml$/)[1]);
      for (const folder of [/^ppt\/slides\/slide\d+\.xml$/, /^ppt\/notesSlides\/notesSlide\d+\.xml$/]) {
        for (const entry of [...zip.keys()].filter(e => folder.test(e)).sort((a, b) => number(a) - number(b))) walk(part(entry), out);
      }
    } else {
      for (const entry of [main, 'word/footnotes.xml', 'word/endnotes.xml']) walk(part(entry), out);
      comments = (part('word/comments.xml').match(/<w:comment[\s/>]/g) || []).length;
    }
  } catch (error) {
    throw new Error(`${name} could not be read as an Office file; it may be password-protected or half-written (${error.message}).`);
  }
  const word = kind === 'docx' || kind === 'docm';
  const result = {
    paragraphs: out.paragraphs,
    words: out.paragraphs.reduce((sum, p) => sum + (p.match(/\S+/g) || []).length, 0),
    tracked: { count: [...out.authors.values()].reduce((a, b) => a + b, 0), authors: Object.fromEntries(out.authors) },
    comments,
    brokenRefs: word ? out.paragraphs.reduce((sum, p) => sum + (p.match(BROKEN) || []).length, 0) : 0,
    lists: word ? out.lists.size : 0,
    splitBold: word ? out.splitBold : 0,
  };
  // Why: compareOffice must not count a cell reference as a number.
  if (kind === 'xlsx' || kind === 'xlsm') Object.defineProperty(result, 'cells', { value: true });
  return result;
}

function compareOffice(before, after) {
  const numbersIn = (file, paragraph) => (file.cells ? paragraph.replace(/^.*?![A-Z]*\d* /s, '') : paragraph).match(NUMBER) || [];
  const key = number => number.replace(/,/g, '').replace('−', '-');
  const unmatched = new Map(), known = new Set(), added = [], newNumbers = [];
  for (const p of before?.paragraphs || []) {
    unmatched.set(p, (unmatched.get(p) || 0) + 1);
    for (const n of numbersIn(before, p)) known.add(key(n));
  }
  for (const p of after.paragraphs) {
    const left = unmatched.get(p);
    if (left) { unmatched.set(p, left - 1); continue; }
    added.push(p);
    for (const n of numbersIn(after, p)) if (!known.has(key(n))) { known.add(key(n)); newNumbers.push(n); }
  }
  return { added, removed: [...unmatched.values()].reduce((a, b) => a + b, 0), newNumbers };
}

module.exports = { OFFICE, readOffice, compareOffice };
