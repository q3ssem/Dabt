// Streets of two lanes that meet at a crossing. Every car has one street to leave by. A street lets its cars out only while nobody waits in it; till then a car may wait in any street that has room.
// st: { map: 1 one crossing with four streets | 2 two crossings with three each, cap: places, go: the kind that leaves by each street (-1 none), start, par, sol }
// s: the row of each street, from its far end to the crossing: the last one is the first to move, and whoever comes in stands before the rest. m: [from, to]
export const home = (st, k) => st.go.indexOf(k);
export const front = (s, a) => s[a][s[a].length - 1] ?? -1;
/** cars whose street has nobody else in it go by themselves */
export const settle = (st, s) => s.map((r, i) => (st.go[i] >= 0 && r.every(k => k === st.go[i]) ? [] : r));
export const fresh = st => settle(st, st.start.map(r => [...r]));
/** does the car leave for good if it goes from a to b? */
export const leaves = (st, s, a, b) => st.go[b] === front(s, a) && !s[b].length;
export const can = (st, s, [a, b]) => a !== b && s[a].length > 0 && s[b].length < st.cap[b];
export const apply = (st, s, [a, b]) => { const o = s.map(r => [...r]), out = leaves(st, s, a, b), k = o[a].pop(); if (!out) o[b].push(k); return settle(st, o); };
export const moves = (st, s) => s.flatMap((_, a) => s.map((_, b) => [a, b])).filter(m => can(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const left = s => s.reduce((n, r) => n + r.length, 0);
export const won = (st, s) => !left(s);
export const key = s => s.map(r => r.join('')).join('|');
/** at least so many moves are still to come: one for a car, two for one that waits in its own street before a stranger, none for those that will go by themselves */
export const least = (st, s) => { let n = 0; s.forEach((r, i) => { let own = true; for (const k of r) { if (k !== st.go[i]) { own = false; n++; } else if (!own) n += 2; } }); return n; };
/** the shortest way to empty streets, or null when more than `most` places were looked at */
export function path(st, s, most = 150000) {
  const from = new Map([[key(s), { g: 0 }]]), Q = []; let f = least(st, s); (Q[f] = []).push([s, 0]);
  for (; f < Q.length; f++) { const q = Q[f]; if (!q) continue; while (q.length) {
    const [x, g] = q.pop(), kx = key(x); if (from.get(kx).g < g) continue; if (won(st, x)) { const W = []; for (let e = from.get(kx); e.m; e = from.get(e.p)) W.push(e.m); return W.reverse(); }
    for (const n of moves(st, x)) { const k = key(n.s), e = from.get(k); if (e && e.g <= g + 1) continue; from.set(k, { g: g + 1, p: kx, m: n.m }); (Q[g + 1 + least(st, n.s)] ||= []).push([n.s, g + 1]); }
    if (from.size > most) return null; } }
  return null;
}
export function hint(st, s) { let z = fresh(st); for (const m of st.sol) { if (key(z) === key(s)) return m; z = apply(st, z, m); } return path(st, s)?.[0] ?? null; }
