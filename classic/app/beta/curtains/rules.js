// The curtains of the theatre: one comes away only when nothing lies over it; a copper ring, then a wooden one, by turns.
// a stage: n curtains (the first half on copper rings), R where they hang, E [above, below]. read: touch all that nothing covers, no turns.
export const above = (st, i) => st.E.filter(e => e[1] === i).map(e => e[0]);
export const copper = (st, i) => i < st.n / 2;
const all = st => [...Array(st.n).keys()];
export const free = (st, s, i) => (st.read ? !above(st, i).length : !s.includes(i) && above(st, i).every(j => s.includes(j)));
export const turn = (st, s) => s.length % 2 === 0;
export const fresh = () => [];
export const apply = (st, s, i) => [...s, i];
export const moves = (st, s) =>
  all(st)
    .filter(i => !s.includes(i) && free(st, s, i) && (st.read || copper(st, i) === turn(st, s)))
    .map(i => ({ m: i, s: [...s, i] }));
export const won = (st, s) =>
  st.read
    ? all(st)
        .filter(i => free(st, s, i))
        .every(i => s.includes(i))
    : s.length === st.n;
export const key = s => s.join();
const mem = new WeakMap();
export function can(st, s) {
  if (won(st, s)) return true;
  let M = mem.get(st);
  if (!M) mem.set(st, (M = new Map()));
  const k = s.reduce((a, i) => a | (1 << i), 0);
  if (!M.has(k))
    M.set(
      k,
      moves(st, s).some(q => can(st, q.s))
    );
  return M.get(k);
}
export const hint = (st, s) => {
  let k = s.length;
  while (!can(st, s.slice(0, k))) k--;
  if (k < s.length) return { back: s.length - k };
  return { i: moves(st, s).find(q => can(st, q.s)).m };
};
/** below first, above last */
export function order(st) {
  const o = [],
    seen = new Set(),
    go = i => {
      if (seen.has(i)) return;
      seen.add(i);
      st.E.filter(e => e[0] === i).forEach(e => go(e[1]));
      o.push(i);
    };
  all(st).forEach(go);
  return o;
}
