// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
/** two full rows with the same three values ask for the one that is missing; the rule may not ask for another */
const missing = v => { const a = v.slice(0, 3); return new Set(a).size === 3 && [...a].sort().join() === v.slice(3, 6).sort().join() && v[6] !== v[7] && a.includes(v[6]) && a.includes(v[7]) ? a.find(q => q !== v[6] && q !== v[7]) : v[8]; };
export default ok => { for (let lv = 1; lv <= rules.max; lv++) for (let seed = 1; seed < 201; seed++) { const { W } = hold(rules, { lv, seed, text }); ok(W.dials.every(a => { const v = W.G.map(g => g[a]); return missing(v) === v[8]; }), `المستوى ${lv}: صفة تُقرأ بطريقتين`); } return rounds(rules, ok, { text }); };
