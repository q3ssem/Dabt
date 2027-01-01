// Thousands of rounds are dealt and held to the owner's conditions, then the game is played without a screen.
import rules, { deal, age, LADDER, SLOT, ROPE, PULL, CART_Y, cartX } from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export default async ok => {
  ok(LADDER.every((a, i) => !i || ['carts', 'n', 'ms'].filter(k => a[k] !== LADDER[i - 1][k]).length === 1), 'درجة تغيّر أكثر من عامل'); ok(LADDER[0].n === 7 && LADDER[0].ms === 1600 && LADDER.at(-1).carts === 4, 'سلم الصعوبة');
  for (let lv = 1; lv <= rules.max; lv++) {
    const rnd = dice(lv * 977 + 5), N = 1e4, bad = {}, still = Array(LADDER[lv - 1].carts).fill(0), miss = k => { bad[k] = (bad[k] || 0) + 1; }; let same = 0, was = -1;
    for (let q = 0; q < N; q++) {
      const d = deal(lv, rnd), old = d.things.filter(k => !d.answer.includes(k)); if (d.to.length !== d.n || d.n !== LADDER[lv - 1].n) miss('العدد'); if (new Set(d.things).size !== d.n) miss('غرض مكرر');
      const quiet = d.last.indexOf(Math.min(...d.last)); if (age(d, quiet) < 4) miss('لا عربة قديمة'); if (d.carts !== LADDER[lv - 1].carts || d.ms !== LADDER[lv - 1].ms) miss('الدرجة'); if (d.answer.every(k => d.things.slice(-d.carts).includes(k))) miss('الجواب آخر الأغراض');
      if (d.answer.some((k, c) => d.things[d.to.lastIndexOf(c)] !== k)) miss('الجواب'); if (d.tray.length !== 6 || new Set(d.tray).size !== 6 || d.answer.some(k => !d.tray.includes(k)) || d.tray.some(k => !d.answer.includes(k) && !old.includes(k))) miss('الصينية');
      still[quiet]++; if (quiet === was) same++; was = quiet;
    }
    ok(!Object.keys(bad).length, `المستوى ${lv}: ${JSON.stringify(bad)}`); const f = 1 / still.length; ok(still.every(n => Math.abs(n / N - f) < .03), `المستوى ${lv}: العربة القديمة تميل إلى مكان ${still}`); ok(Math.abs(same / N - f) < .03, `المستوى ${lv}: مكانها يُعرف من الجولة السابقة`);
  }
  ok(JSON.stringify(deal(9, dice(42))) === JSON.stringify(deal(9, dice(42))), 'البذرة نفسها أعطت جولة أخرى');
  /* the hand: places swap, nothing is told before the rope, and the rope waits for every cart */
  const { W } = hold(rules, { lv: 1, text }), run = s => { for (let i = 0; i < s * 60; i++) W.step(1 / 60); }, drag = (a, b) => { W.down(...a); W.move(...b); run(.3); W.up(...b); }, cart = c => [cartX(c, 3), CART_Y + 26]; run(20); ok(W.phase === 'ask', 'لا تظهر الصينية');
  const [a, b, c] = W.d.tray, pull = () => drag(ROPE, [ROPE[0], ROPE[1] + PULL + 20]); pull(); ok(W.phase === 'ask', 'الحبل سلّم قبل أن تمتلئ العربات');
  drag(SLOT(0), cart(0)); drag(SLOT(1), cart(1)); drag(cart(0), cart(1)); ok(W.put[0] === b && W.put[1] === a, 'عربتان لا تتبادلان'); drag(SLOT(2), cart(0)); ok(W.put[0] === c && !W.put.includes(b), 'الجديد لا يحل محل القديم'); drag(cart(0), SLOT(4)); ok(W.put[0] === null, 'لا يرجع إلى الصينية');
  drag(SLOT(2), cart(0)); drag(SLOT(1), cart(2)); ok(W.ok === null, 'ظهر الحكم قبل الحبل'); W.down(...ROPE); W.move(ROPE[0], ROPE[1] + 10); W.up(ROPE[0], ROPE[1] + 10); ok(W.phase === 'ask', 'لمسة الحبل وحدها سلّمت'); pull(); ok(W.phase === 'end' && W.ok.length === 3, 'الحبل لا يسلّم');
  await rounds(rules, ok, { text, levels: [1, 3, 6, 9, 13, 14], least: 10 });
};
