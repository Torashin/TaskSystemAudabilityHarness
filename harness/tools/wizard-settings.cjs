'use strict';
// The wizard's settings step: one numbered line per setting with its current value. A number edits it.
const fs = require('node:fs');
const path = require('node:path');
const { ENV_KEYS, ENV_SPECS, OUTPUT_STYLES, hookIds, validateEnv } = require('./install-options.cjs');
const { choose, askValue } = require('./wizard-ui.cjs');
const { defaultEnv, targetHome } = require('./wizard-answers.cjs');
const { aboutFile, askAbout } = require('./wizard-about.cjs');

const ENV_LABELS = {
  ECC_HOOK_PROFILE: ['Hook profile', 'Kept for older hooks; none of the current ones uses it. Turn hooks on or off one by one below.'],
  ECC_TASK_FLOW: ['Task flow', 'Which task-record flow the hooks and task commands follow: lean or standard.'],
  ECC_FILE_SIZE_LIMIT: ['File-size limit', 'Most lines a code file may grow to before the size gate refuses the write.'],
  HARNESS_BOARD_CONTEXT: ['Board context', 'on tells a queue session what the owner changed on the board; off keeps it quiet.'],
};
const HOOK_TEXT = {
  'task-gate': 'Refuses edits to a second code file until an open task record lists it.',
  'file-size-gate': 'Refuses a write that makes a code file longer than the size limit.',
  'queue-ask-gate': 'Stops an unattended queue run from asking the owner a question.',
  'result-capture': 'At the end of each turn, saves new result files to the board\'s results log.',
  'lean-stop-gate': 'Asks once to finish an open task before the session ends.',
  'board-changes': 'Before each tool call, tells a queue session what the owner changed on the board, and any chat when it passes 100,000 or 200,000 tokens.',
  'board-changes-turn': 'Before each prompt, tells a queue session what the owner changed on the board, and any chat when it passes 100,000 or 200,000 tokens.',
  'lean-session-note': 'When a session starts, refreshes the queue page and lists its open tasks.',
};
const RULES_OFF = ['task-gate', 'lean-stop-gate'];

/** The editable settings for these answers, in menu order. */
function settingsList(answers, root, defaults) {
  const items = ENV_KEYS.map(key => ({
    label: ENV_LABELS[key][0] + ' (' + key + ')', hint: ENV_LABELS[key][1], value: answers.env[key], changed: answers.env[key] !== defaults[key], key,
  }));
  for (const id of hookIds(root)) {
    items.push({ label: 'Hook ' + id, hint: HOOK_TEXT[id] || 'A policy hook.', value: answers.disabledHooks.includes(id) ? 'off' : 'on', changed: answers.disabledHooks.includes(id), hook: id });
  }
  if (answers.providers.includes('claude')) items.push({ label: 'Output style', hint: 'plain-language makes Claude Code write in plain words; none leaves the style unset.', value: answers.outputStyle, changed: answers.outputStyle !== 'plain-language', style: true });
  if (answers.where !== 'isolated') items.push({ label: 'Superpowers release folder', hint: 'A folder holding a pinned Superpowers release to add; blank means none.', value: answers.superpowers || '(none)', changed: Boolean(answers.superpowers), superpowers: true });
  items.push({ label: 'Create machine-notes file', hint: 'Write ~/.agents/harness-local.md after install if it is missing; an existing file is never changed.', value: answers.machineNotes ? 'yes' : 'no', changed: answers.machineNotes, notes: true });
  items.push({ label: 'About you', hint: 'Who you are, what you do and how you like to work. Both assistants read it from ~/.agents/about-me.md, which stays on this computer.', value: fs.existsSync(aboutFile(targetHome(answers))) ? 'in your file' : answers.about ? 'filled in' : 'empty', changed: Boolean(answers.about), about: true });
  return items;
}

async function edit(p, answers, item) {
  if (item.key) {
    const spec = ENV_SPECS[item.key];
    if (spec.values) answers.env[item.key] = spec.values[await choose(p, { title: item.label + ': ' + item.hint, options: spec.values.map(value => ({ label: value })), def: spec.values.indexOf(answers.env[item.key]) })];
    else answers.env[item.key] = await askValue(p, `${item.label} (${spec.hint}) [${answers.env[item.key]}]: `, text => text === '' ? answers.env[item.key] : validateEnv([item.key + '=' + text])[item.key]);
  } else if (item.hook) {
    const off = !answers.disabledHooks.includes(item.hook);
    answers.disabledHooks = off ? [...answers.disabledHooks, item.hook] : answers.disabledHooks.filter(id => id !== item.hook);
    p.say(`${item.hook} is now ${off ? 'off' : 'on'}.`);
    if (off && RULES_OFF.includes(item.hook)) p.say(`Warning: with ${item.hook} off, the task record rules are no longer enforced.`);
  } else if (item.style) {
    answers.outputStyle = OUTPUT_STYLES[await choose(p, { title: item.label + ': ' + item.hint, options: OUTPUT_STYLES.map(value => ({ label: value })), def: OUTPUT_STYLES.indexOf(answers.outputStyle) })];
  } else if (item.superpowers) {
    answers.superpowers = await askValue(p, 'Superpowers release folder (blank for none): ', text => {
      if (text === '') return '';
      if (!fs.existsSync(text) || !fs.statSync(text).isDirectory()) throw new Error('That folder does not exist. Type an existing folder, or leave blank for none.');
      return path.resolve(text);
    });
  } else if (item.notes) {
    answers.machineNotes = await choose(p, { title: item.label + ': ' + item.hint, options: [{ label: 'No' }, { label: 'Yes' }], def: answers.machineNotes ? 1 : 0 }) === 1;
  } else if (item.about) {
    answers.about = await askAbout(p, targetHome(answers));
  }
}

async function settingsStep(p, answers, root) {
  const defaults = defaultEnv(root);
  for (;;) {
    const items = settingsList(answers, root, defaults);
    p.say('\nSettings (* marks a value changed from the default):');
    items.forEach((item, i) => p.say(`${String(i + 1).padStart(3)}. ${item.changed ? '*' : ' '} ${item.label}: ${item.value}\n       ${item.hint}`));
    const reply = await p.ask('Number to change, Enter = continue: ');
    if (reply === '') return;
    if (!/^\d+$/.test(reply) || reply < 1 || reply > items.length) { p.say(`Type a number from 1 to ${items.length}, or press Enter.`); continue; }
    await edit(p, answers, items[reply - 1]);
  }
}

module.exports = { settingsStep, settingsList, RULES_OFF };
