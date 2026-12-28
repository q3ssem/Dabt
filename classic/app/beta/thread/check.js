// The written order is legal and wins at its last strip, and a full search over every order finds no shorter cloth than the target.
import * as R from './rules.js';
import stages from './stages.js';
/** the shortest cloth that any order of all the strips can give, and how many orders give it: every set of strips with every last one. One strip never lies whole inside another, so the last strip alone decides what comes after */
export function least(st) {
  const S = st.strips,
    n = S.length,
    full = (1 << n) - 1,
    best = Array.from({ length: 1 << n }, () => new Array(n).fill(null));
  for (let i = 0; i < n; i++) best[1 << i][i] = [S[i].length, 1];
  for (let set = 1; set <= full; set++)
    for (let last = 0; last < n; last++) {
      const here = best[set][last];
      if (!here) continue;
      for (let next = 0; next < n; next++) {
        if ((set >> next) & 1) continue;
        const long = here[0] + S[next].length - R.over(S[last], S[next]),
          to = set | (1 << next),
          was = best[to][next];
        if (!was || long < was[0]) best[to][next] = [long, here[1]];
        else if (long === was[0]) was[1] += here[1];
      }
    }
  const ends = best[full].filter(Boolean),
    d = Math.min(...ends.map(e => e[0]));
  return [d, ends.filter(e => e[0] === d).reduce((sum, e) => sum + e[1], 0)];
}
export default ok => {
  stages.forEach((st, i) => {
    const name = `المرحلة ${i + 1}`;
    let s = R.fresh(st),
      fine = !R.won(st, s);
    st.sol.forEach((m, k) => {
      fine &&= R.moves(st, s).some(x => x.m === m);
      s = R.apply(st, s, m);
      fine &&= R.won(st, s) === (k === st.sol.length - 1);
    });
    ok(fine && st.sol.length === st.par && st.par === st.strips.length, `${name}: الحل المكتوب`);
    ok(!st.strips.some((a, x) => st.strips.some((b, y) => x !== y && b.includes(a))), `${name}: لا شريط داخل شريط`);
    const [d] = least(st);
    ok(d === st.target, `${name}: الأقصر ${d} والمكتوب ${st.target}`);
    // the hint leads from the start to the end
    s = R.fresh(st);
    while (!R.won(st, s) && s.length < st.par) {
      const h = R.hint(st, s);
      if (h.i === undefined) break;
      s = R.apply(st, s, h.i);
    }
    ok(R.won(st, s), `${name}: التلميح`);
  });
  ok(new Set(stages.map(st => JSON.stringify(st.strips))).size === 25, 'خمس وعشرون مرحلة مختلفة');
};
