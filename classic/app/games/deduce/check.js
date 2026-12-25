// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
/** the plain rules: one property, or all but one */
const PLAIN = [...['s', 'c'].flatMap(k => [0, 1, 2, 3].flatMap(v => [t => t[k] === v, t => t[k] !== v])), ...[1, 2, 3].map(v => t => t.n === v), t => t.o === 1, t => !t.o];
/** all ten tiles are tried in the box; no plain rule may agree with every lamp and still sort the new tiles another way */
function sure(ok, lv, seed) { const { W } = hold(rules, { lv, seed, text }); for (const p of W.pool) { W.down(p.x, p.y); W.move(215, 300); W.up(215, 300); for (let i = 0; i < 40; i++) W.step(1 / 30); } W.btn.on = true; W.down(W.btn.x, W.btn.y); W.up(W.btn.x, W.btn.y); for (let i = 0; i < 20 && W.phase === 'test'; i++) { const p = W.probe(); if (p.tap[1] === W.btn.y) break; W.down(...p.tap); W.up(...p.tap); } ok(W.tried.length === 10 && !PLAIN.some(f => W.tried.every(p => f(p) === p.ok) && W.test.some(t => f(t) !== t.a)), `المستوى ${lv}: قاعدة أبسط توافق كل البلاطات`); }
export default ok => { for (let lv = 1; lv <= rules.max; lv++) for (let seed = 1; seed < 41; seed++) sure(ok, lv, seed); return rounds(rules, ok, { text }); };
