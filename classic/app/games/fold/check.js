// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules, { mir } from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
/** apart from the rules: every layer that the punch meets, a crease through its middle too, is opened again to its own place on the sheet */
const meets = (p, x, y) => { const s = p.map(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], l = Math.hypot(c - a, d - b) || 1; return ((c - a) * (y - b) - (d - b) * (x - a)) / l; }); return s.every(v => v > -1e-6) || s.every(v => v < 1e-6); };
const through = W => [...new Set(W.holes.flatMap(([x, y]) => W.layersAt.at(-1).filter(l => meets(l.p, x, y)).map(l => l.inv.reduce((q, f) => mir(q, f.n, f.c), [x, y]).map(v => Math.round(v * 2) / 2).join())))].sort().join(' ');
export default ok => { for (let lv = 1; lv <= rules.max; lv++) for (let seed = 1; seed < 9; seed++) { const { W } = hold(rules, { lv, seed, text }); ok(through(W) === [...W.want].sort().join(' '), `المستوى ${lv}: ثقب يمر من الورقة ولا يُحسب`); } return rounds(rules, ok, { text }); };
