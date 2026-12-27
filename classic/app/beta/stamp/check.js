// Ten thousand rounds are dealt, then players with a known hand play the real rules on a clock of our own: the wrong habits must not pay, and the measure must find the hand it was given.
import rules, { deal, median, FALL, LEAD, LETTERS, LIMIT, TOP, OPEN, STAY, HUMAN, needOf } from './rules.js'; import text from './text.js';
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/** one sitting: o = { press, book, seed, touch, screen: the phone's delays, lift, stop: how fast the hand answers a crack, spread, late, blind, always: lifts so long after every pull, lazy, frame, jitter } */
export async function play(o = {}) {
  const rnd = dice(o.seed || 5), gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(6.283 * rnd()), real = performance.now, F = o.frame || 1000 / 60, D = o.touch ?? 40, S = o.screen ?? 30, letters = [], ev = {}; let T = 1000, todo = [], L = null, seen = 0, kept = 0;
  performance.now = () => T; rules.book = o.book || {}; rules.lags = []; rules.keep = () => { kept++; }; const api = { rnd: dice((o.seed || 5) * 91 + 3), run: { lv: 1 }, emit: k => { ev[k] = (ev[k] || 0) + 1; }, word: (k, ...a) => typeof text[k] === 'function' ? text[k](...a) : text[k], say() {}, hud() {}, wake() {}, paused: false };
  try {
    const W = rules.create(null, api), at = (t, f) => todo.push([t, f]), press = k => { const b = W.BT[k]; W.down(b.x, b.y); T += 40; W.up(b.x, b.y); }; press(o.press); if (W.scr === 'how') press('go'); let n = 0;
    for (; n < 40000 && W.scr !== 'desk'; n++) {
      const to = T + F * (1 + (o.jitter || 0) * (rnd() - .5)); todo.sort((a, b) => a[0] - b[0]); while (todo.length && todo[0][0] <= to) { const [t, f] = todo.shift(); T = Math.max(T, t); f(); } T = to; W.step(F / 1000, false, T);
      if (W.L && W.L !== L) { const me = L = W.L; seen = 0; todo = []; letters.push(me); if (!(o.lazy && rnd() < o.lazy)) at(T + 560 + S + D + gauss() * 40, () => { if (W.L !== me) return; W.down(215, 650); W.move(215, 695); if (W.ph !== 'hold') return; me.t0 = T; const up = () => { if (W.L === me && !me.stopped) W.up(215, 695); }; if (o.always) at(T + o.always, up); else if (me.way === 2) at(T + FALL[2] + S + D + (o.late || 0) + gauss() * (o.spread ?? 35), up); }); }
      if (W.L && W.at(T).crack && !seen) { const me = W.L; seen = T; me.lead = me.t0 === undefined ? 0 : FALL[me.way] - (T - me.t0); if (!o.blind) at(T + S + D + ((me.way === 1 ? o.lift : o.stop) ?? 210) + gauss() * (o.noise ?? 25), () => { if (W.L !== me) return; if (me.way === 1) W.up(215, 695); else me.stopped = 1; }); }
      if (W.ph === 'done' && !W.L.free) { W.L.free = 1; const me = W.L; at(T + 120, () => { if (W.L === me) W.up(215, 695); }); }
    }
    return { book: rules.book, letters, ev, kept, over: W.scr === 'desk' };
  } finally { performance.now = real; }
}
/** many sittings of the same player: the middle of every number */
export async function many(o, n = 30) { const R = { d: [], r: [], n1: [], n2: [], off: [], go: [0, 0], stop: [0, 0], goN: [0, 0], stopN: [0, 0], over: true }; for (let i = 1; i <= n; i++) { const book = {}; for (const press of ['gauge', '1', '2']) R.over &&= (await play({ ...o, late: press === 'gauge' ? 0 : o.late, press, book, seed: i * 37 + (+press || 0) })).over; R.d.push(book.dev.d); R.r.push(book.dev.r); for (const w of [1, 2]) { const b = book['w' + w]; R['n' + w].push(b.need); for (const k of ['go', 'goN', 'stop', 'stopN']) R[k][w - 1] += b[k]; } R.off.push(book.w2.off); } return R; }
export default async ok => {
  /* the deal */
  const rnd = dice(977), N = 1e4, pos = Array(LETTERS).fill(0), totals = {}; let all = 0, bad = 0, after = [0, 0];
  for (let i = 0; i < N; i++) { const a = deal(rnd), n = a.filter(Boolean).length; if (a.length !== LETTERS || n < 7 || n > 9 || a[0] || a[1] || a.some((v, i) => v && a[i + 1] && a[i + 2])) bad++; totals[n] = (totals[n] || 0) + 1; all += n; a.forEach((v, j) => { if (v) pos[j]++; if (j > 1 && a[j - 1]) { after[1]++; if (v) after[0]++; } }); }
  ok(!bad, `${bad} جولة خالفت شروط التوليد`); const base = all / N / (LETTERS - 2); ok(pos.slice(2).every(p => Math.abs(p / N - base) < .03), `الشرخ يميل إلى مكان: ${pos}`); ok(Math.abs(pos[31] / N - base) < .03, 'مصير الرسالة الأخيرة يُعرف'); ok(Object.values(totals).every(n => n / N > .25), `عدد الشروخ لا يتنوع: ${JSON.stringify(totals)}`); ok(after[0] / after[1] > .15, 'الشرخ لا يأتي بعد شرخ');
  ok(JSON.stringify(deal(dice(42))) === JSON.stringify(deal(dice(42))), 'البذرة نفسها أعطت جولة أخرى');
  ok(LEAD(5) === 320 && LEAD(1) === 440 && LEAD(TOP) === 200 && [...Array(TOP - 1).keys()].every(i => LEAD(i + 1) - LEAD(i + 2) === 30), 'سلم الشرخ');
  /* the measure finds the hand and the phone it was given */
  const M = await many({}), slow = await many({ touch: 70, screen: 50 }), quick = await many({ lift: 170, stop: 170 }), late = await many({ late: 90 }); const m = median;
  ok(M.over && slow.over && quick.over && late.over, 'جولة لا تنتهي'); ok(Math.abs(m(M.d) - 70) < 15 && Math.abs(m(slow.d) - 120) < 15, `فرق الجوال: ${m(M.d)} و${m(slow.d)}`); ok(Math.abs(m(M.r) - 280) < 20, `رد اليد ${m(M.r)}`); ok(Math.abs(m(M.n1) - m(M.r)) < 25, `الأولى لا تساوي رد اليد: ${m(M.n1)} و${m(M.r)}`);
  ok(m(slow.n1) - m(M.n1) > 30, 'تأخر الجوال لا يظهر في الأولى'); ok(Math.abs(m(slow.n2) - m(M.n2)) < 20, `تأخر الجوال أثّر في الثانية: ${m(M.n2)} و${m(slow.n2)}`); ok(m(quick.n2) < m(M.n2), 'يد أسرع لم تقصر المهلة'); ok(M.go[0] / M.goN[0] > .97 && M.go[1] / M.goN[1] > .93, 'يد سليمة لا تختم العادية'); ok(m(late.off) > 60 && Math.abs(m(M.off)) < 25, `الانتظار لا يظهر: ${m(late.off)}`);
  /* habits that must not pay */
  for (const press of ['1', '2']) {
    const a = (await play({ press, blind: 1 })).book['w' + press]; ok(a.stop === 0 && a.go >= a.goN - 1, `${press}: الختم الدائم أوقف ${a.stop}`); ok(a.lv === 1 && a.end === 'high', `${press}: الختم الدائم لم ينزل بالسلم`);
    const b = (await play({ press, always: 150 })).book['w' + press]; ok(b.go === 0, `${press}: الرفع الدائم ختم ${b.go}`); const c = await play({ press, lazy: 1 }); ok(c.over && c.book['w' + press].go === 0 && c.book['w' + press].idle > 0, `${press}: من لا يسحب نجح`);
  }
  const w = (await play({ press: '2', late: 220 })).book.w2; ok(w.go < w.goN * .2 && w.late > 0, `من يؤخر الرفع لينتظر الشرخ ختم ${w.go} من ${w.goN}`);
  /* one letter at a time, held still */
  const real = performance.now; let T = 1000; performance.now = () => T; try {
    const open = (press, dev) => { rules.book = dev === undefined ? {} : { dev: { d: dev, r: 300, fps: 60 } }; rules.lags = []; rules.keep = () => {}; const api = { rnd: dice(77), run: { lv: 1 }, emit() {}, word: () => '', say() {}, hud() {}, wake() {}, paused: false }, W = rules.create(null, api); const go = k => { const b = W.BT[k]; W.down(b.x, b.y); W.up(b.x, b.y); }; go(press); go('go'); return [W, api]; };
    const run = (W, ms) => { for (let t = 0; t < ms; t += 10) { T += 10; W.step(.01, false, T); } }, ready = W => { for (let i = 0; i < 500 && W.ph !== 'ready'; i++) run(W, 10); }, pull = W => { W.down(215, 650); W.move(215, 690); }, skip = W => { while (W.ph !== 'done') run(W, 10); W.up(215, 690); while (W.ph === 'done') run(W, 10); ready(W); };
    let [W] = open('1', 60); ready(W); W.down(215, 650); W.move(215, 670); ok(W.ph === 'ready', 'لمسة قصيرة بدأت الهبوط'); W.move(215, 685); ok(W.ph === 'hold', 'السحب لا يبدأ الهبوط'); run(W, 540); ok(W.ph === 'hold', 'خُتم قبل مهلة الجوال'); run(W, 40); ok(W.L.res === 'stamp' && W.L.good, 'الثبات لا يختم'); run(W, 3000); ok(W.ph === 'done', 'رسالة جديدة والإصبع لم يرتفع'); W.up(215, 685); run(W, 20); ok(W.ph === 'in', 'لا تأتي رسالة بعد الرفع');
    ready(W); pull(W); run(W, 100); W.up(215, 690, true); ok(W.L.res === 'spoilt' && W.L.good === null, 'إلغاء النظام حُسب'); run(W, 700); ready(W); pull(W); run(W, 100); T += 200; W.step(.045, false, T); ok(W.L.res === 'spoilt', 'شاشة وقفت وحُسبت الرسالة');
    let api;[W, api] = open('1', 60); ready(W); pull(W); run(W, 50); api.paused = true; W.step(.01, true, T += 10); ok(W.L.res === 'spoilt', 'صفحة الشرح لا توقف الرسالة'); run(W, 5000); ok(W.ph === 'done', 'الرسائل تمشي تحت الشرح');
    [W] = open('2', 60); for (const [ms, k, good] of [[900, 'early', false], [1060, 'stamp', true], [1220, 'late', false]]) { ready(W); while (W.L.stop) { pull(W); skip(W); } pull(W); run(W, ms); W.up(215, 690); ok(W.L.res === k && W.L.good === good, `الثانية: رفع عند ${ms} صار ${W.L.res}`); while (W.ph === 'done') run(W, 10); }
    [W] = open('2', 60); ready(W); while (!W.L.stop) { pull(W); skip(W); } pull(W); run(W, 1000 + 60 + STAY + 20); ok(W.L.res === 'held' && W.L.good, 'الثانية: منع الرفع لا يوقف'); W.up(215, 690); [W] = open('2', 60); ready(W); while (!W.L.stop) { pull(W); skip(W); } pull(W); run(W, 700); W.up(215, 690); ok(W.L.res === 'stamp' && W.L.good === false, 'الثانية: الرفع بعد الشرخ لم يختم');
  } finally { performance.now = real; }
  /* a screen that skips, and one that draws half as often */
  ok((await play({ press: '1', jitter: 1.4 })).over && (await play({ press: '2', frame: 33.4 })).over, 'شاشة متقطعة تعطّل الجولة');
  ok(HUMAN < 100 && OPEN === 130 && needOf([320, 290, 260, 230], 260) === 245, 'الحساب');
};
