// The gaps between the passers-by. Rules alone. The board: L is how many beats the ring has; ways: [a, b] a free path between two gaps; gates: [a, b, on, len] a crossing drawn from a to b, open to whoever enters it while the beat is one of the len beats from on.
// wait: the gaps where one may stand still; at: the first gap; t: the first beat; goal: the last gap. A gap is a cell of a grid 5 wide: x = c % 5, y = c / 5 | 0.
// s = [gap, beat]. m = a neighbouring gap, or 'w' to wait one beat. Every accepted move turns the ring by one beat; a refused one does not.
// Walking a crossing against its arrow, back to where it starts, is always open.
export const W = 5;
export const fresh = st => [st.at, st.t];
export const open = (g, t, L) => (t - g[2] + L) % L < g[3];
export const why = (st, [c, t], m) => {
  if (m === 'w') return st.wait.includes(c) ? null : 'crowd';
  if (st.ways.some(([a, b]) => a === c && b === m || b === c && a === m)) return null;
  const g = st.gates.find(([a, b]) => a === c && b === m || b === c && a === m);
  return !g ? 'far' : g[1] === c || open(g, t, st.L) ? null : 'shut';
};
export const apply = (st, [c, t], m) => [m === 'w' ? c : m, (t + 1) % st.L];
export const near = (st, c) => [...st.ways, ...st.gates].flatMap(([a, b]) => a === c ? [b] : b === c ? [a] : []);
export const moves = (st, s) => [...near(st, s[0]), 'w'].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s[0] === st.goal;
export const key = s => s.join();
