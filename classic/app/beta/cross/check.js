// Every way to hold the cars back is tried: the written answer is legal and wins at its last move, `all` names every answer there is, and par is the fewest cars any of them holds back.
import * as R from './rules.js';
import stages from './stages.js';
/** every choice of waits that lets all the cars through */
export function answers(st) {
  const found = [],
    n = st.routes.length,
    ways = (st.lim + 1) ** n;
  for (let k = 0; k < ways; k++) {
    const s = [];
    for (let i = 0, rest = k; i < n; i++) {
      s.push(rest % (st.lim + 1));
      rest = Math.floor(rest / (st.lim + 1));
    }
    if (R.won(st, s)) found.push(s);
  }
  return found;
}
export default ok => {
  stages.forEach((st, i) => {
    const name = `المرحلة ${i + 1}`;
    let s = R.fresh(st),
      fine = !R.won(st, s);
    st.sol.forEach((m, k) => {
      fine &&= R.moves(st, s).some(x => R.key(x.m) === R.key(m));
      s = R.apply(st, s, m);
      fine &&= R.won(st, s) === (k === st.sol.length - 1);
    });
    ok(fine && st.sol.length === st.par, `${name}: الحل المكتوب`);
    const all = answers(st),
      least = Math.min(...all.map(a => a.filter(v => v).length));
    ok(least === st.par, `${name}: الأقل ${least} والمكتوب ${st.par}`);
    ok(all.map(R.key).sort().join('|') === st.all.map(R.key).sort().join('|'), `${name}: الحلول ${all.length} والمكتوب ${st.all.length}`);
    // the hint leads from the start to the end
    s = R.fresh(st);
    for (let k = 0; k < st.routes.length && !R.won(st, s); k++) {
      const h = R.hint(st, s);
      s = R.apply(st, s, [h.i, h.v]);
    }
    ok(R.won(st, s), `${name}: التلميح`);
    ok(st.routes.every(r => r.every((q, k) => q < st.at.length && q !== r[k + 1])), `${name}: الطرق`);
  });
  ok(new Set(stages.map(st => JSON.stringify([st.routes, st.shut]))).size === 25, 'خمس وعشرون مرحلة مختلفة');
};
