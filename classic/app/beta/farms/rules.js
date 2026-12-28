// The orchards of the valley: the land is cut into oblongs, each with one well in it, and as many squares as the well says. The rules alone.
// a stage: n × n squares, wells {square: number}, ponds. A state is the orchards laid so far, each as [first square, last square].
export const cells = (st, [a, b]) => {
  const n = st.n,
    x0 = Math.min(a % n, b % n),
    x1 = Math.max(a % n, b % n),
    y0 = Math.min((a / n) | 0, (b / n) | 0),
    y1 = Math.max((a / n) | 0, (b / n) | 0),
    o = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.push(y * n + x);
  return o;
};
export const tidy = (st, q) => {
  const c = cells(st, q);
  return [c[0], c[c.length - 1]];
};
export const full = (st, s) => new Set(s.flatMap(q => cells(st, q)));
/** what is wrong with an orchard: '' nothing, 'pond', 'met' it lies on another, 'none' no well, 'two' wells, 'more' or 'less' squares than its well says */
export function why(st, s, q) {
  const c = cells(st, q),
    f = full(st, s);
  if (c.some(p => st.ponds.includes(p))) return 'pond';
  if (c.some(p => f.has(p))) return 'met';
  const w = c.filter(p => st.wells[p]);
  return !w.length ? 'none' : w.length > 1 ? 'two' : c.length > st.wells[w[0]] ? 'more' : c.length < st.wells[w[0]] ? 'less' : '';
}
export const fresh = () => [];
/** a move lays an orchard, or takes away the one that is there */
export const apply = (st, s, q) => {
  const k = q.join();
  return s.some(z => z.join() === k) ? s.filter(z => z.join() !== k) : [...s, q];
};
export const moves = () => [];
export const won = (st, s) => full(st, s).size === st.n * st.n - st.ponds.length;
export const key = s =>
  s
    .map(q => q.join())
    .sort()
    .join(';');
/** an orchard that is not in the answer, or one still to come: the largest first */
export const hint = (st, s) => {
  const has = q => l => l.some(z => z.join() === q.join()),
    bad = s.find(q => !has(q)(st.sol));
  if (bad) return { bad };
  return { next: st.sol.filter(q => !has(q)(s)).sort((a, b) => cells(st, b).length - cells(st, a).length)[0] };
};
