'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { OFFICE, readOffice, compareOffice } = require(path.join(__dirname, '..', '..', 'checks', 'office.cjs'));
const { zip, run, para, list } = require('./office-fixture.js');

const docx = (body, extra = {}) => readOffice(zip({ 'word/document.xml': `<?xml version="1.0"?><w:document><w:body>${body}</w:body></w:document>`, ...extra }), 'a.docx');

test('OFFICE matches the listed extensions only', () => {
  assert.ok(['a.docx', 'a.DOCM', 'a.xlsx', 'a.xlsm', 'a.pptx'].every(n => OFFICE.test(n)));
  assert.ok(!['a.doc', 'a.pptm', 'a.docx.bak'].some(n => OFFICE.test(n)));
});

test('text reads as if tracked changes were accepted', () => {
  const result = docx(
    para(run('Fish &amp; chips') + '<w:r><w:tab/><w:t>at</w:t><w:br/><w:t>&#x35;</w:t></w:r>'
      + `<w:ins w:author="Ann">${run(' new')}</w:ins><w:del w:author="Bob"><w:r><w:delText>gone</w:delText></w:r></w:del>`
      + `<w:moveFrom w:author="Bob">${run('left')}</w:moveFrom><w:moveTo w:author="Bob">${run(' arrived')}</w:moveTo>`
      + '<w:r><w:instrText> REF x </w:instrText></w:r>', '<w:tabs><w:tab w:val="left"/></w:tabs>')
    + `<w:tbl><w:tr><w:tc>${para(run('cell'))}</w:tc></w:tr></w:tbl>` + para('') + '<w:p/>');
  assert.deepEqual(result.paragraphs, ['Fish & chips at 5 new arrived', 'cell']);
  assert.equal(result.words, 8);
  assert.deepEqual(result.tracked, { count: 4, authors: { Ann: 1, Bob: 3 } });
});

test('text boxes are read once, and footnotes are read', () => {
  const box = text => `<w:txbxContent>${para(run(text))}</w:txbxContent>`;
  const result = docx(para(`${run('outer ')}<w:r><mc:AlternateContent><mc:Choice>${box('boxed')}</mc:Choice><mc:Fallback>${box('boxed')}</mc:Fallback></mc:AlternateContent></w:r>${run('end')}`),
    { 'word/footnotes.xml': `<w:footnotes><w:footnote>${para(run('note'))}</w:footnote></w:footnotes>` });
  assert.deepEqual(result.paragraphs, ['boxed', 'outer end', 'note']);
});

test('a deleted paragraph mark joins the two paragraphs', () => {
  const result = docx(para(run('one '), '<w:rPr><w:del w:author="Ann"/></w:rPr>') + para(run('two')));
  assert.deepEqual(result.paragraphs, ['one two']);
});

test('formatting changes, comments, broken references and lists are counted', () => {
  const result = docx(
    para(run('Error! Reference source not found. error! bookmark not defined.'), list(3) + '<w:pPrChange w:author="Ann"><w:pPr>' + list(9) + '</w:pPr></w:pPrChange>')
    + para(run('b'), list(3)) + para(run('c'), list(4)) + para(run('d'), list(0)) + para('<w:r><w:rPr><w:rPrChange w:author="Ann"><w:rPr><w:b/></w:rPr></w:rPrChange></w:rPr><w:t>e</w:t></w:r>'),
    { 'word/comments.xml': '<w:comments><w:comment w:author="Ann"><w:p/></w:comment><w:comment w:author="Bob"><w:p/></w:comment></w:comments>' });
  assert.equal(result.brokenRefs, 2);
  assert.equal(result.lists, 2);
  assert.equal(result.comments, 2);
  assert.deepEqual(result.tracked, { count: 2, authors: { Ann: 2 } });
});

test('splitBold counts only a bold change in the middle of a word', () => {
  assert.equal(docx(para(run('Wa', '') + run('rning'))).splitBold, 1);
  assert.equal(docx(para(run('Wa', '') + run('rning', ''))).splitBold, 0);
  assert.equal(docx(para(run('Wa', ' w:val="0"') + run('rning'))).splitBold, 0);
  assert.equal(docx(para(run('Warning ', '') + run('text'))).splitBold, 0);
  assert.equal(docx(para(run('Wa', '')) + para(run('rning'))).splitBold, 0);
});

test('moved paragraphs are not changes, and only unseen numbers are new', () => {
  const file = (...paragraphs) => ({ paragraphs });
  assert.deepEqual(compareOffice(file('a 1', 'b 1204', 'b 1204'), file('b 1204', 'a 1', 'b 1204')), { added: [], removed: 0, newNumbers: [] });
  const result = compareOffice(file('old 1204 and 7'), file('now 1,204 at −0.35, -0.35, 12% of 10-20', 'AB-111 XY1 v2.5 ABC123 sub-9 12mm 7'));
  assert.equal(result.added.length, 2);
  assert.equal(result.removed, 1);
  assert.deepEqual(result.newNumbers, ['−0.35', '12%', '10', '20', '9', '12']);
  assert.deepEqual(compareOffice(null, file('x 3')), { added: ['x 3'], removed: 0, newNumbers: ['3'] });
});

test('xlsx gives one paragraph per non-empty cell without counting the reference', () => {
  const result = readOffice(zip({
    'xl/workbook.xml': '<workbook><sheets><sheet name="Run 2" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><r><t>Flow </t></r><r><t>rate</t></r></si></sst>',
    'xl/worksheets/sheet1.xml': '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" s="2"/><c r="C1"><f>1+1</f><v>2</v></c><c r="D1" t="inlineStr"><is><t>in</t></is></c></row></sheetData></worksheet>',
  }), 'a.xlsx');
  assert.deepEqual(result.paragraphs, ['Run 2!A1 Flow rate', 'Run 2!C1 2', 'Run 2!D1 in']);
  assert.deepEqual(compareOffice(null, result).newNumbers, ['2']);
  assert.deepEqual([result.comments, result.lists, result.splitBold, result.brokenRefs, result.tracked.count], [0, 0, 0, 0, 0]);
});

test('pptx reads slides in numeric order, then speaker notes', () => {
  const slide = text => `<p:sld><a:p><a:r><a:t>${text}</a:t></a:r></a:p><a:p/></p:sld>`;
  const result = readOffice(zip({
    'ppt/presentation.xml': '<p:presentation/>', 'ppt/slides/slide10.xml': slide('ten'), 'ppt/slides/slide2.xml': slide('two'),
    'ppt/notesSlides/notesSlide1.xml': slide('say this'),
  }), 'a.pptx');
  assert.deepEqual(result.paragraphs, ['two', 'ten', 'say this']);
  assert.equal(result.comments, 0);
});

test('a file that is not a readable zip throws a plain message', () => {
  const good = zip({ 'word/document.xml': '<w:document/>' });
  for (const bad of [Buffer.from('not a zip'), good.subarray(0, good.length - 30), Buffer.alloc(0)]) {
    assert.throws(() => readOffice(bad, 'a.docx'), /could not be read as an Office file/);
  }
});
