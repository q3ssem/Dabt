// Every way to share the places between the two springs is looked through (branch and bound): par is the least, and one way alone reaches it.
import * as R from './rules.js';
import stages from './stages.js';
export function least(st) {
  const N = st.w * st.h,
    used = [...new Set(st.ways.flat())],
    set = new Array(N).fill(-1),
    road = R.roads(st);
  st.a.forEach(p => {
    set[p] = 0;
  });
  st.b.forEach(p => {
    set[p] = 1;
  });
  const rest = used.filter(p => set[p] < 0),
    price = i => (R.free(st, i) ? 1 : 99);
  let best = 99,
    n = 0,
    cost0 = 0;
  st.ways.forEach(([a, b], i) => {
    if (set[a] >= 0 && set[b] >= 0 && set[a] !== set[b]) cost0 += price(i);
  });
  const whole = k => {
    const T = k ? st.b : st.a,
      seen = new Set([T[0]]),
      q = [T[0]];
    for (const p of q)
      for (const [t] of road[p])
        if (set[t] === k && !seen.has(t)) {
          seen.add(t);
          q.push(t);
        }
    return T.every(p => seen.has(p));
  };
  const go = (k, c) => {
    if (c > best || c > 98) return;
    if (k === rest.length) {
      if (!whole(0) || !whole(1)) return;
      if (c < best) {
        best = c;
        n = 0;
      }
      n++;
      return;
    }
    const p = rest[k];
    for (const v of [0, 1]) {
      let d = c;
      for (const [t, i] of road[p]) if (set[t] >= 0 && set[t] !== v) d += price(i);
      set[p] = v;
      go(k + 1, d);
    }
    set[p] = -1;
  };
  go(0, cost0);
  return [best, n];
}
export default ok => {
  stages.forEach((st, i) => {
    const name = `المرحلة ${i + 1}`;
    let s = R.fresh(st),
      fine = !R.won(st, s);
    st.sol.forEach((m, k) => {
      fine &&= R.moves(st, s).some(x => x.m[0] === m[0] && x.m[1] === m[1]);
      s = R.apply(st, s, m);
      fine &&= R.won(st, s) === (k === st.sol.length - 1);
    });
    ok(fine && st.sol.length === st.par, `${name}: الحل المكتوب`);
    const [d, n] = least(st);
    ok(d === st.par, `${name}: الأقل ${d} والمكتوب ${st.par}`);
    ok(n === 1, `${name}: طرق الحل ${n}`);
    const near = (a, b) => {
      const x = Math.abs((a % st.w) - (b % st.w)),
        y = Math.abs(((a / st.w) | 0) - ((b / st.w) | 0));
      return x + y;
    };
    ok(
      st.ways.every(([a, b], k) => near(a, b) === (st.over?.some(o => o.includes(k, 1)) ? 2 : 1)),
      `${name}: كل قناة بين جارين`
    );
    const h = R.hint(st, R.fresh(st));
    ok(!h.wrong.length && !h.dry.length && h.places.length > 2, `${name}: التلميح من البداية`);
  });
  ok(new Set(stages.map(st => JSON.stringify([st.ways, st.a, st.b]))).size === stages.length, 'كل المراحل مختلفة');
};
