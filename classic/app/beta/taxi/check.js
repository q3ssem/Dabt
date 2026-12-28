// The written road is legal by the very rules of the game and wins at its last square; no road is shorter; the fuel is just that road. And no simple habit wins.
import * as R from './rules.js';
import stages from './stages.js';
const WAYS = {
  'الأقرب دائمًا': (w, h) => [...w, ...h],
  'املأ المقاعد أولًا': (w, h) => (w.length ? w : h),
  'أنزل من معك أولًا': (w, h) => (h.length ? h : w)
};
/** goes to the nearest of what it wants, 60 times with the ties by lot; how often the fuel is enough */
function habit(st, pick, rnd) {
  let w = 0;
  for (let n = 0; n < 60; n++) {
    let s = R.fresh(st),
      goal = -1;
    while (s.length <= st.par && !R.won(st, s)) {
      const r = R.read(st, s);
      if (goal < 0 || goal === r.p) {
        let c = 0;
        for (let i = 0; i < 6; i++) c += (r.on >> i) & 1;
        const L = pick(
            c < st.cap ? st.a.filter((_, i) => !(((r.on | r.dn) >> i) & 1)) : [],
            st.b.filter((_, i) => (r.on >> i) & 1)
          ),
          T = L.length ? L : [st.s],
          m = Math.min(...T.map(q => R.dist(st, r.p, q))),
          z = T.filter(q => R.dist(st, r.p, q) === m);
        goal = z[(rnd() * z.length) | 0];
      }
      const o = R.next(st, r.p).filter(q => R.dist(st, q, goal) < R.dist(st, r.p, goal)),
        q = o[(rnd() * o.length) | 0],
        [x, y] = R.enter(st, q, r.on, r.dn);
      if (x !== r.on || y !== r.dn) goal = -1;
      s = R.apply(st, s, q);
    }
    w += R.won(st, s);
  }
  return w;
}
export default ok => {
  let seed = 9;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  stages.forEach((st, i) => {
    const name = `المرحلة ${i + 1}`;
    let s = R.fresh(st),
      fine = true;
    st.sol.forEach((q, k) => {
      fine &&= R.moves(st, s).some(x => x.m === q);
      s = R.apply(st, s, q);
      fine &&= R.won(st, s) === (k === st.sol.length - 1);
    });
    ok(fine && st.sol.length === st.par, `${name}: الحل المكتوب`);
    const w = R.way({ ...st }, { ...R.read(st, R.fresh(st)), left: 80 });
    ok(w?.length === st.par, `${name}: الأقل ${w?.length} والوقود ${st.par}`);
    const all = [st.s, ...st.a, ...st.b];
    ok(
      new Set(all).size === all.length &&
        !all.some(p => st.w.includes(p)) &&
        all.every(p => R.dist(st, st.s, p) < 900) &&
        st.a.length === st.b.length,
      `${name}: الأماكن`
    );
    for (const [n, f] of Object.entries(WAYS)) {
      const v = habit(st, f, rnd);
      ok(v <= 1, `${name}: طريقة «${n}» تكسب ${v} من 60`);
    }
    // the lamp never lights on the way to the answer, and the help leads from the start to the end, and back from a wrong turn
    s = R.fresh(st);
    let lamp = true;
    for (const q of st.sol) {
      s = R.apply(st, s, q);
      const r = R.read(st, s);
      lamp &&= R.need(st, r) <= r.left;
    }
    ok(lamp, `${name}: لمبة الوقود`);
    s = R.fresh(st);
    for (let k = 0; k < st.par && !R.won(st, s); k++) {
      const h = R.hint(st, s);
      if (!h.way) break;
      s = R.apply(st, s, h.way[0]);
    }
    ok(R.won(st, s), `${name}: التلميح`);
    let t = R.fresh(st),
      miss = null;
    for (const q of st.sol) {
      const x = R.moves(st, t).find(m => !R.way(st, R.read(st, m.s)));
      if (x) {
        miss = [t, x.s];
      }
      t = R.apply(st, t, q);
    }
    if (miss) {
      const h = R.hint(st, miss[1]);
      ok(h.good === miss[0].length - 1 && h.back === 1, `${name}: التلميح بعد الخطأ`);
    }
  });
  ok(new Set(stages.map(st => JSON.stringify([st.s, st.a, st.b, st.w]))).size === 25, 'خمس وعشرون مرحلة مختلفة');
};
