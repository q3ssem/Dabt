// The gaps between the passers-by. Rules alone. The board: L is how many beats the ring has; ways: [a, b] a free path between two gaps; gates: [a, b, on, len] a crossing drawn from a to b, open to whoever enters it while the beat is one of the len beats from on.
// wait: the gaps where one may stand still; at: the first gap; t: the first beat; goal: the last gap. A gap is a cell of a grid 5 wide: x = c % 5, y = c / 5 | 0.
// Second showing, land: [gap, on, len] a gap that lets one in only when the beat after the step is one of the len beats from on. Third, post: a mate holds the ring when told, m = 'h': the next move leaves the beat as it is. s then has a third part, 1 while it is held.
// s = [gap, beat]. m = a neighbouring gap, or 'w' to wait one beat. Every accepted move turns the ring by one beat; a refused one does not.
// Walking a crossing against its arrow, back to where it starts, is always open.
export const W = 5;
export const fresh = st => st.post ? [st.at, st.t, 0] : [st.at, st.t];
export const open = (g, t, L) => (t - g[2] + L) % L < g[3];
const beat = (st, t, held) => held ? t : (t + 1) % st.L;
/** may one come into this gap at beat t? */
export const lands = (st, c, t, held) => !st.land || st.land[0] !== c || open([0, 0, st.land[1], st.land[2]], beat(st, t, held), st.L);
export const why = (st, [c, t, held], m) => {
  if (m === 'h') return !st.post || held ? 'same' : null;
  if (m === 'w') return st.wait.includes(c) ? null : 'crowd';
  if (st.ways.some(([a, b]) => a === c && b === m || b === c && a === m)) return lands(st, m, t, held) ? null : 'late';
  const g = st.gates.find(([a, b]) => a === c && b === m || b === c && a === m);
  return !g ? 'far' : g[1] === c || open(g, t, st.L) ? lands(st, m, t, held) ? null : 'late' : 'shut';
};
export const apply = (st, [c, t, held], m) => m === 'h' ? [c, t, 1] : [m === 'w' ? c : m, beat(st, t, held), ...(st.post ? [0] : [])];
/** the gaps beside this one */
export const next = (st, c) => [...st.ways, ...st.gates].flatMap(([a, b]) => a === c ? [b] : b === c ? [a] : []);
export const moves = (st, s) => [...next(st, s[0]), 'w', ...(st.post ? ['h'] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s[0] === st.goal;
export const key = s => s.join();
const maps = new WeakMap();
/** how many steps are left by the shortest road on paper */
export const near = (st, s) => { let D = maps.get(st); if (!D) { D = new Map([[st.goal, 0]]); const q = [st.goal]; for (const c of q) for (const n of next(st, c)) if (!D.has(n)) { D.set(n, D.get(c) + 1); q.push(n); } maps.set(st, D); } return D.get(s[0]); };
export const plain = st => { const { post, ...o } = st; if (st.show > 2) return o; const { land, ...q } = o; return q; };
