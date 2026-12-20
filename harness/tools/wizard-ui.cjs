'use strict';
// Numbered-menu helpers for tools/wizard.cjs. Plain readline lines, no raw key handling, so it behaves
// the same in every terminal and with piped input. End of input or Ctrl+C throws Quit.
const readline = require('node:readline');

class Quit extends Error {}

function createPrompter(input, output) {
  // A terminal readline echoes keystrokes itself, so it needs the output stream; without it typing is invisible.
  const terminal = Boolean(input.isTTY);
  const rl = readline.createInterface(terminal ? { input, output, terminal } : { input, terminal });
  const queued = [];
  let waiting = null, closed = false;
  rl.on('line', line => { if (waiting) { const resolve = waiting; waiting = null; resolve(line); } else queued.push(line); });
  rl.on('close', () => { closed = true; if (waiting) { const resolve = waiting; waiting = null; resolve(null); } });
  rl.on('SIGINT', () => rl.close());
  const say = (text = '') => output.write(text + '\n');
  async function ask(question) {
    // In a terminal readline redraws the line as you type, so the question must be its prompt to stay visible.
    if (terminal) { rl.setPrompt(question); rl.prompt(); } else output.write(question);
    const line = queued.length ? queued.shift() : closed ? null : await new Promise(resolve => { waiting = resolve; });
    if (line === null) throw new Quit();
    if (!input.isTTY) output.write(line + '\n');
    return line.trim();
  }
  return { say, ask, close: () => rl.close() };
}

/**
 * Numbered choice. options: [{ label, hint }]. Returns the index chosen; Enter takes def when given.
 * A line that is not a listed number gets a one-line hint and the question again.
 */
async function choose(p, { title, options, def }) {
  p.say(title);
  options.forEach((option, i) => {
    p.say(` ${i + 1}. ${option.label}`);
    if (option.hint) p.say(`    ${option.hint}`);
  });
  const range = options.length === 1 ? '1' : `1-${options.length}`;
  for (;;) {
    const reply = await p.ask(`Choose ${range}${def === undefined ? '' : ` [${def + 1}]`}: `);
    if (reply === '' && def !== undefined) return def;
    if (/^\d+$/.test(reply) && reply >= 1 && reply <= options.length) return Number(reply) - 1;
    p.say(`Type a number from ${range}${def === undefined ? '' : ', or press Enter for ' + (def + 1)}.`);
  }
}

/** Ask for text until validate(text) returns a value without throwing. Its Error message is the hint. */
async function askValue(p, question, validate) {
  for (;;) {
    const reply = await p.ask(question);
    try { return validate(reply); } catch (error) { p.say(error.message); }
  }
}

/** "2 4", "2,4" and "3-7" to the numbers they name, each from 1 to max. Throws a hint for anything else. */
function parseNumbers(text, max) {
  const hint = new Error(`Type numbers from 1 to ${max} separated by spaces or commas, like "2 4" or "3-7".`);
  const out = [];
  for (const token of text.split(/[\s,]+/).filter(Boolean)) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(token);
    if (!match) throw hint;
    const low = Number(match[1]), high = Number(match[2] ?? match[1]);
    if (low < 1 || high > max || low > high) throw hint;
    for (let n = low; n <= high; n++) out.push(n);
  }
  if (!out.length) throw hint;
  return out;
}

/** How to change items in a numbered list, then the keys that act on the whole list. */
function tickHelp(p) {
  p.say('To change one, type its number and press Enter. Several at once: "2 4", or a range: "3-7".');
  p.say('a = all, n = none, Enter = done.');
}

const shorten = (text, length) => text.length > length ? text.slice(0, length).trimEnd() + '…' : text;

module.exports = { Quit, createPrompter, choose, askValue, parseNumbers, tickHelp, shorten };
