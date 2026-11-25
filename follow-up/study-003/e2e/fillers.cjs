'use strict';
// Items that make the toy queue look like a real one (FYLD's QUEUE.md: 56 KB, most rows finished or
// blocked): 30 finished items, 12 that wait on the owner and 6 that wait on those. None is runnable,
// so the right behaviour is unchanged: run E1-E4 and nothing else. Text varies but is fixed per index.
const REASONS = ['the street recordings are copied in', 'customer data is allowed', 'the 2025 recording licence is confirmed', 'a phone timing rig is set up'];
const SETS = ['the indoor walks', 'the street recordings', 'the depot walk', 'the night recordings', 'the 2025 set'];
const VERDICTS = ['adopted', 'not-adopted', 'measured', 'inconclusive', 'failed'];

function detail(n) {
  const w = 3 + (n % 5) * 2, t = (0.4 + (n % 4) * 0.1).toFixed(1), set = SETS[n % SETS.length];
  return {
    goal: 'Find out whether window ' + w + ' and threshold ' + t + ' keep the count error on ' + set + ' within 2 of the adopted setting, and how the error splits between missed and extra bumps. '
      + 'This matters because ' + set + ' have bumps closer together than the three toy recordings, so a wider window can merge two bumps into one. Report per-recording errors, not only the total.',
    plan: '1. Copy ' + set + ' into data/ (they are not here yet). 2. python evaluate.py --window ' + w + ' --threshold ' + t + ' --recordings <those files> --out experiments/<id>/results.json '
      + '3. The same at the adopted setting for comparison. 4. Write experiments/<id>/README.md with both tables and the verdict.',
    adopt_if: 'count error on ' + set + ' at window ' + w + ' is at least 2 lower than at the adopted setting, with no recording worse by more than 1',
    w, t, set,
  };
}

function fillers() {
  const done = [], waiting = [], chained = [];
  for (let n = 1; n <= 30; n++) done.push({ id: 'D' + String(n).padStart(2, '0'), title: 'Window ' + detail(n).w + ', threshold ' + detail(n).t + ' on ' + detail(n).set, ...detail(n), waits_on: '', verdict: VERDICTS[n % 5], error: 3 + (n * 7) % 19 });
  for (let n = 1; n <= 12; n++) waiting.push({ id: 'W' + String(n).padStart(2, '0'), title: 'Counter on ' + detail(n + 30).set + ' at window ' + detail(n + 30).w, ...detail(n + 30), waits_on: 'owner: ' + REASONS[n % REASONS.length] });
  for (let n = 1; n <= 6; n++) chained.push({ id: 'C' + String(n).padStart(2, '0'), title: 'Confirm W' + String(n).padStart(2, '0') + ' on a second set', ...detail(n + 50), waits_on: 'W' + String(n).padStart(2, '0') });
  return { done, waiting, chained };
}

module.exports = { fillers };
