// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
// And the promises of the ladder: only lamps, always in their places, the row grows by one, and no level is harder than its number was before.
import rules, { ladder } from './rules.js'; import text from './text.js'; import { play, rounds } from '../../check/play.js';
const before = lv => ({ n: Math.min(14, 4 + Math.floor(lv * .5)), unit: Math.max(.13, .4 - lv * .017) });
export default async ok => {
  await rounds(rules, ok, { text, levels: Array.from({ length: rules.max }, (_, i) => i + 1) });
  for (let lv = 1; lv <= rules.max; lv++) {
    const a = ladder(lv), b = before(lv), z = lv > 1 ? ladder(lv - 1) : a; ok(a.n <= b.n && a.unit >= b.unit, `المستوى ${lv}: أصعب مما كان قبل 3.0.0`); ok(a.n === z.n ? lv === 1 || a.unit < z.unit : a.n === z.n + 1, `المستوى ${lv}: الدرجة ليست متساوية`); ok(a.unit >= .5 - 1e-9, `المستوى ${lv}: الضوء أقصر من نصف ثانية`);
    let seen = [], was = -1, bad = '', turns = 0, place = ''; await play(rules, { lv, text, every: 3, hand: W => { const p = JSON.stringify(W.pos); place ||= p; if (p !== place) bad ||= 'تحرك مصباح من مكانه'; if (W.phase === 'show') { if (W.on >= 0 && was < 0) seen.push(W.on); was = W.on; return null; } was = -1; if (seen.length) { turns++; if (seen.join() !== W.seq.join()) bad ||= `أضاء ${seen} والمطلوب ${W.seq}`; if (W.seq.length !== a.n) bad ||= `الطول ${W.seq.length} لا ${a.n}`; seen = []; } return W.probe(); } });
    ok(!bad && turns === rules.run.rounds, `المستوى ${lv}: ${bad || turns + ' جولات'}`);
  }
  /* a wrong touch: the right lamp is the one that lights */
  let right = 0, wrong = 0; await play(rules, { lv: 5, text, every: 3, hand: W => { if (W.miss?.shown) W.on < 0 || W.on === W.miss.want && W.miss.want !== W.miss.c ? right++ : wrong++; const p = W.probe(); return p && { tap: W.pos.find(q => q !== p.tap) }; } }); ok(right > 0 && !wrong, 'بعد الخطأ لا يضيء المصباح الصحيح');
};
