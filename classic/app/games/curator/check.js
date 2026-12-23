// Every cabinet has one right order, counted by a full search, and the game's own answer finishes it.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js'; import { holds } from './holds.js';
/** how many orders keep every note, up to two */
function count(clues, n, w, h) { const at = Array(n).fill(-1), used = Array(n).fill(false), whole = c => c.slice(1, ['row', 'col', 'corner'].includes(c[0]) ? 2 : 3).every(a => at[a] >= 0), size = a => clues.filter(c => c[1] === a || !['row', 'col', 'corner'].includes(c[0]) && c[2] === a).length, order = [...Array(n).keys()].sort((a, b) => size(b) - size(a)); let k = 0; const go = i => { if (k > 1) return; if (i === n) { k++; return; } const a = order[i]; for (let p = 0; p < w * h; p++) { if (used[p]) continue; used[p] = true; at[a] = p; if (clues.every(c => !whole(c) || holds(c, at, w, h))) go(i + 1); used[p] = false; at[a] = -1; } }; go(0); return k; }
export default ok => {
  rules.stages.forEach((s, i) => { ok(s.c.every(c => holds(c, s.at, s.w, s.h)), `المرحلة ${i + 1}: الحل يخالف الشروط`); ok(count(s.c, s.it.length, s.w, s.h) === 1, `المرحلة ${i + 1}: أكثر من ترتيب واحد`); });
  return stages(rules, ok, { text });
};
