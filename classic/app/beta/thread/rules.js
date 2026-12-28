// The thread of memory: strips joined end to end, each lying over the end of the cloth by the longest part they share. The rules alone.
// a stage: strips, target: the shortest cloth there is. A state is the order of the strips joined so far.
export const over = (a, b) => {
  for (let k = Math.min(a.length, b.length); k; k--) if (a.slice(-k) === b.slice(0, k)) return k;
  return 0;
};
export const join = (st, s) => s.reduce((t, i) => t + st.strips[i].slice(over(t, st.strips[i])), '');
/** where each strip lies on the cloth: [first cell, how many of its cells lie over the cloth before it] */
export const lies = (st, s) => {
  let t = '';
  return s.map(i => {
    const b = st.strips[i],
      k = over(t, b),
      a = t.length - k;
    t += b.slice(k);
    return [a, k];
  });
};
export const fresh = () => [];
export const apply = (st, s, i) => [...s, i];
export const moves = (st, s) =>
  st.strips
    .map((_, i) => i)
    .filter(i => !s.includes(i))
    .map(i => ({ m: i, s: [...s, i] }));
export const won = (st, s) => s.length === st.strips.length && join(st, s).length === st.target;
export const key = s => s.join();
const can = (st, s) => {
  if (join(st, s).length > st.target) return null;
  if (s.length === st.strips.length) return [];
  for (const { m, s: n } of moves(st, s)) {
    const r = can(st, n);
    if (r) return [m, ...r];
  }
  return null;
};
/** the next strip, or how many to take back */
export const hint = (st, s) => {
  let k = s.length,
    r;
  while (!(r = can(st, s.slice(0, k)))) k--;
  return k < s.length ? { back: s.length - k } : { i: r[0] };
};
