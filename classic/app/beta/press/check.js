// The written order is legal and ends in the sample at its last block. Every block must be printed, so no answer can be shorter. A full search over every order finds that one alone wins.
import * as R from './rules.js';
import stages from './stages.js';
/** how many orders of all the blocks end in the sample. Sets of blocks are taken one by one: a block may come next only if it spoils no square that is already right for good */
export function orders(st) {
  const n = st.m.length,
    count = new Array(1 << n).fill(0),
    shown = st.t.map((v, p) => (R.seen(st, p) ? v : null));
  // before[i]: the blocks that must be down before block i, for i shows on a square they share
  const before = st.m.map((own, i) =>
    st.m.reduce((set, other, j) => (j !== i && own.some(p => shown[p] === i && other.includes(p)) ? set | (1 << j) : set), 0)
  );
  const right = shown.every((v, p) => v === null || (v < 0 ? !st.m.some(own => own.includes(p)) : st.m[v].includes(p)));
  count[0] = right ? 1 : 0;
  for (let set = 0; set < 1 << n; set++)
    if (count[set])
      for (let i = 0; i < n; i++) if (!((set >> i) & 1) && (before[i] & set) === before[i]) count[set | (1 << i)] += count[set];
  return count[(1 << n) - 1];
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
    ok(fine, `${name}: الحل المكتوب`);
    ok(st.par === st.sol.length && st.par === st.m.length, `${name}: الأقل`);
    const n = orders(st);
    ok(n === 1, `${name}: طرق الحل ${n}`);
    // the hint leads from the start to the end
    s = R.fresh(st);
    for (let k = 0; k < st.par; k++) s = R.apply(st, s, R.hint(st, s).i);
    ok(R.won(st, s), `${name}: التلميح`);
  });
  ok(new Set(stages.map(st => JSON.stringify([st.m, st.t, st.hide]))).size === 25, 'خمس وعشرون مرحلة مختلفة');
};
