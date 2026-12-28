// The written answer is legal at each step and wins at its last. A full search over every order finds that one alone wins in the stages by turns, and what the picture shows is what the rules say: curtains overlap where one is above the other, and nowhere else.
import * as R from './rules.js';
import stages from './stages.js';
/** how many orders take every curtain away by the rules, by the sets of curtains already gone */
export function orders(st) {
  const seen = new Map();
  const go = s => {
    if (R.won(st, s)) return 1;
    const set = s.reduce((a, i) => a | (1 << i), 0);
    if (!seen.has(set))
      seen.set(
        set,
        R.moves(st, s).reduce((sum, x) => sum + go(x.s), 0)
      );
    return seen.get(set);
  };
  return go(R.fresh(st));
}
const meet = ([x, y, w, h], [X, Y, W, H]) => x < X + W && X < x + w && y < Y + H && Y < y + h;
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
    ok(fine && st.sol.length === st.par, `${name}: الحل المكتوب`);
    // in a stage for the eye, just the curtains nothing covers; in the others every curtain, one at a time
    const bare = [...Array(st.n).keys()].filter(k => !R.above(st, k).length);
    ok(st.par === (st.read ? bare.length : st.n), `${name}: الأقل`);
    if (!st.read) ok(orders(st) === 1, `${name}: طرق الحل ${orders(st)}`);
    const pairs = st.R.flatMap((a, x) => st.R.map((b, y) => (x < y && meet(a, b) ? `${x},${y}` : null)).filter(Boolean));
    ok(
      pairs.sort().join(';') ===
        st.E.map(([a, b]) => `${Math.min(a, b)},${Math.max(a, b)}`)
          .sort()
          .join(';'),
      `${name}: التداخل`
    );
    // the hint leads from the start to the end
    s = R.fresh(st);
    for (let k = 0; k < st.par; k++) s = R.apply(st, s, R.hint(st, s).i);
    ok(R.won(st, s), `${name}: التلميح`);
  });
  ok(new Set(stages.map(st => JSON.stringify([st.R, st.E]))).size === 5, 'خمس مراحل مختلفة');
};
