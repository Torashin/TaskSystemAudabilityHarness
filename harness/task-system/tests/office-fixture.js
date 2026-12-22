'use strict';
// Tiny Office files for tests: a zip writer and the Word markup the tests need.
const { deflateRawSync } = require('node:zlib');

/** A minimal zip: the first entry deflated, the rest stored. CRCs are left 0 because the reader skips them. */
function zip(parts) {
  const locals = [], central = [];
  let offset = 0;
  Object.entries(parts).forEach(([name, text], i) => {
    const data = i ? Buffer.from(text) : deflateRawSync(Buffer.from(text));
    const local = Buffer.alloc(30), entry = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(name.length, 26);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(i ? 0 : 8, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    locals.push(local, Buffer.from(name), data);
    central.push(entry, Buffer.from(name));
    offset += 30 + name.length + data.length;
  });
  const directory = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(parts).length, 10);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

const run = (text, bold) => `<w:r>${bold === undefined ? '' : `<w:rPr><w:b${bold}/></w:rPr>`}<w:t xml:space="preserve">${text}</w:t></w:r>`;
const para = (inner, props = '') => `<w:p>${props ? `<w:pPr>${props}</w:pPr>` : ''}${inner}</w:p>`;
const list = id => `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`;
const word = body => zip({ 'word/document.xml': `<?xml version="1.0"?><w:document><w:body>${body}</w:body></w:document>` });

module.exports = { zip, run, para, list, word };
