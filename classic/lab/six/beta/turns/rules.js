// Streets of two lanes that meet at a crossing. On the lane that comes in, cars stand in a row and only the first can move. By the lane that goes out there is a board with the kinds the street lets out, one after another.
// A car whose kind is next on a board drives out by that street and is gone. Any other can wait in a place of the yard.
// st: { map: 1 one crossing with four streets | 2 two crossings with three each, yard: how many places, in: kinds by street, the first is at the crossing, out: kinds by street in their turn, par, sol }
// s: { i: how many left each street, o: how many each board let out, y: who stands in the yard (-1 nobody) }. m: [from, to]: a street, or YARD + place
export const YARD = 10;
export const fresh = st => ({ i: st.in.map(() => 0), o: st.out.map(() => 0), y: Array(st.yard).fill(-1) });
export const who = (st, s, a) => (a >= YARD ? s.y[a - YARD] ?? -1 : st.in[a]?.[s.i[a]] ?? -1);
export const asks = (st, s, b) => st.out[b]?.[s.o[b]] ?? -1;
export const outs = (st, s, a) => { const k = who(st, s, a); return k < 0 ? [] : st.out.map((_, b) => b).filter(b => asks(st, s, b) === k); };
export const place = s => { const p = s.y.indexOf(-1); return p < 0 ? -1 : YARD + p; };
export const can = (st, s, [a, b]) => who(st, s, a) >= 0 && (b >= YARD ? a < YARD && s.y[b - YARD] === -1 : asks(st, s, b) === who(st, s, a));
export const apply = (st, s, [a, b]) => { const k = who(st, s, a), n = { i: [...s.i], o: [...s.o], y: [...s.y] }; if (a >= YARD) n.y[a - YARD] = -1; else n.i[a]++; if (b >= YARD) n.y[b - YARD] = k; else n.o[b]++; return n; };
export const left = (st, s) => st.out.reduce((n, r, b) => n + r.length - s.o[b], 0);
export const won = (st, s) => !left(st, s);
export const key = s => s.i.join('') + '|' + s.o.join('') + '|' + [...s.y].sort().join('');
/** every move that differs: all empty places of the yard are one, and so are two cars of one kind in it */
export const moves = (st, s) => {
  const m = [], p = place(s); st.in.forEach((_, a) => { for (const b of outs(st, s, a)) m.push([a, b]); if (p >= 0 && who(st, s, a) >= 0) m.push([a, p]); });
  s.y.forEach((k, j) => { if (k >= 0 && s.y.indexOf(k) === j) for (const b of outs(st, s, YARD + j)) m.push([YARD + j, b]); });
  return m.map(m => ({ m, s: apply(st, s, m) }));
};
/** the shortest way to empty streets, or null */
export function path(st, s) {
  const from = new Map([[key(s), null]]); let q = [s]; if (won(st, s)) return [];
  while (q.length) { const N = []; for (const x of q) for (const n of moves(st, x)) { const k = key(n.s); if (from.has(k)) continue; from.set(k, [x, n.m]); if (won(st, n.s)) { const W = []; for (let e = from.get(k); e; e = from.get(key(e[0]))) W.push(e[1]); return W.reverse(); } N.push(n.s); } q = N; }
  return null;
}
export const hint = (st, s) => path(st, s)?.[0] ?? { back: 1 };
