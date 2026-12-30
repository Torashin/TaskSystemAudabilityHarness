'use strict';
// The wizard's personal section: a few questions about the person, written to <home>/.agents/about-me.md.
// render.cjs puts that file into both assistants' instructions. It never lives in the harness folder.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const QUESTIONS = [
  ['who', 'Who I am', 'Your name and role (blank to skip): '],
  ['work', 'What I do', 'What you work on, and what you know well (blank to skip): '],
  ['how', 'How I like to work', 'How you like answers and decisions handled (blank to skip): '],
];
const aboutFile = home => path.join(home, '.agents', 'about-me.md');

/** The answered questions as Markdown, or '' when none was answered. */
function aboutText(about) {
  return QUESTIONS.filter(([key]) => about?.[key]).map(([key, title]) => `## ${title}\n\n${about[key]}\n`).join('\n');
}

async function askAbout(p, home) {
  const file = aboutFile(home);
  if (fs.existsSync(file)) { p.say(`You already have ${file}. Edit it in any text editor, then run ${path.resolve(home) === path.resolve(os.homedir()) ? 'node tools/render.cjs' : 'this wizard again for that home'}.`); return null; }
  const about = {};
  for (const [key, , question] of QUESTIONS) about[key] = await p.ask(question);
  return aboutText(about) ? about : null;
}

/** Writes the answers unless the person already has a file. Returns the path written, or ''. */
function writeAbout(about, home) {
  const file = aboutFile(home), text = aboutText(about);
  if (!text || fs.existsSync(file)) return '';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}

module.exports = { QUESTIONS, aboutFile, aboutText, askAbout, writeAbout };
