// Every way to cut the land is searched: there is one alone, and it is the written one. The written answer is legal at each step and wins at its last orchard.
import * as R from './rules.js';
import stages from './stages.js';
/** how many ways there are to cut the land; it stops at `most` */
export function ways(st, most = 2) {
  const n = st.n,
    taken = new Array(n * n).fill(false);
  st.ponds.forEach(p => {
    taken[p] = true;
  });
  let found = 0;
  const go = () => {
    // the first bare square is the upper corner of the next orchard
    const p = taken.indexOf(false);
    if (p < 0) return void found++;
    const x = p % n,
      y = Math.floor(p / n);
    for (let right = x; right < n && !taken[y * n + right]; right++)
      for (let foot = y; foot < n; foot++) {
        const squares = R.cells(st, [p, foot * n + right]),
          wells = squares.filter(q => st.wells[q]);
        if (squares.some(q => taken[q]) || wells.length > 1) break;
        if (wells.length !== 1 || st.wells[wells[0]] !== squares.length) continue;
        squares.forEach(q => {
          taken[q] = true;
        });
        go();
        squares.forEach(q => {
          taken[q] = false;
        });
        if (found >= most) return;
      }
  };
  go();
  return found;
}
export default ok => {
  stages.forEach((st, i) => {
    const name = `المرحلة ${i + 1}`;
    let s = R.fresh(st),
      fine = !R.won(st, s);
    st.sol.forEach((q, k) => {
      fine &&= R.why(st, s, q) === '' && R.tidy(st, q).join() === q.join();
      s = R.apply(st, s, q);
      fine &&= R.won(st, s) === (k === st.sol.length - 1);
    });
    ok(fine, `${name}: الحل المكتوب`);
    // each orchard has one well, so no answer can have fewer than the wells
    ok(st.par === st.sol.length && st.par === Object.keys(st.wells).length, `${name}: الأقل`);
    const n = ways(st);
    ok(n === 1, `${name}: طرق الحل ${n}`);
    // the hint leads from the start to the end, and finds an orchard that is out of place
    s = R.fresh(st);
    for (let k = 0; k < st.par; k++) s = R.apply(st, s, R.hint(st, s).next);
    ok(R.won(st, s), `${name}: التلميح`);
    const stray = [0, 0];
    ok(st.sol.some(q => q.join() === stray.join()) || R.hint(st, [stray]).bad === stray, `${name}: التلميح بعد الخطأ`);
  });
  ok(new Set(stages.map(st => JSON.stringify([st.n, st.wells, st.ponds]))).size === 25, 'خمس وعشرون مرحلة مختلفة');
};
