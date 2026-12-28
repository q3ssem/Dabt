// The printing house: every block is pressed once, and the ink of the last lies over what is under it. The rules alone.
// a stage: n × n squares, m the squares of each block, t the sample (a block for each square, -1 bare paper), hide the squares of the sample that a stain covers.
export const fresh = () => [];
export const print = (st, s) => {
  const t = Array(st.n * st.n).fill(-1);
  for (const i of s) for (const p of st.m[i]) t[p] = i;
  return t;
};
export const apply = (st, s, i) => [...s, i];
export const moves = (st, s) =>
  st.m
    .map((_, i) => i)
    .filter(i => !s.includes(i))
    .map(i => ({ m: i, s: [...s, i] }));
export const seen = (st, p) => !st.hide.includes(p);
export const won = (st, s) => s.length === st.m.length && print(st, s).every((v, p) => !seen(st, p) || v === st.t[p]);
export const key = s => s.join();
/** an order for the blocks still to come that ends in the sample, or null: taken from the last print back */
export function rest(st, s) {
  const open = new Set([...Array(st.n * st.n).keys()]),
    left = new Set(st.m.map((_, i) => i).filter(i => !s.includes(i))),
    o = [];
  while (left.size) {
    const i = [...left].find(i => st.m[i].every(p => !open.has(p) || !seen(st, p) || st.t[p] === i));
    if (i === undefined) return null;
    left.delete(i);
    o.unshift(i);
    st.m[i].forEach(p => open.delete(p));
  }
  const now = print(st, s);
  return [...open].every(p => !seen(st, p) || now[p] === st.t[p]) ? o : null;
}
export const hint = (st, s) => {
  let k = s.length,
    r;
  while (!(r = rest(st, s.slice(0, k)))) k--;
  return k < s.length ? { back: s.length - k } : { i: r[0], last: r[r.length - 1] };
};
