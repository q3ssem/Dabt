// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
/** the board turns to "not the colour of the one before": that holds for the first car too */
const first = (ok, seed) => { const { W } = hold(rules, { lv: 14, seed, text }), seen = new Set(); let last = null; for (let f = 0; f < 60 * 70; f++) { W.step(1 / 60); for (const c of W.cars) if (!seen.has(c)) { seen.add(c); if (W.rule.same && last) ok(!!c.bad === (c.c === last.c), 'لون التي قبلها يُحسب من أول مركبة'); last = c; } } };
export default ok => { for (let seed = 1; seed < 13; seed++) first(ok, seed); return rounds(rules, ok, { text }); };
