// Streets that meet at a crossing. A street is a row of cars, from its far end to the crossing: the last one is the first to leave, and whoever comes in stands behind the rest.
// st: { map: 1 one crossing with four streets | 2 two crossings with three each and a passage between them, cap: places, go: the kind that lives in each street (-1 none), start }
// the passage (6 in map 2) has two mouths: its first car stands at the upper crossing, its last at the lower.
export const PASS = 6;
export const side = (st, i) => (st.map === 1 ? 1 : i === PASS ? 3 : i < 3 ? 1 : 2);
export const near = (st, a, b) => a !== b && !!(side(st, a) & side(st, b));
/** which car of street a would leave for street b: its place in the row, or -1 */
export const front = (st, s, a, b) => (!s[a].length ? -1 : a === PASS && side(st, b) === 1 ? 0 : s[a].length - 1);
export const fresh = st => st.start.map(r => [...r]);
export const can = (st, s, [a, b]) => near(st, a, b) && s[a].length > 0 && s[b].length < st.cap[b];
export const apply = (st, s, [a, b]) => {
  const o = s.map(r => [...r]), k = o[a].splice(front(st, s, a, b), 1)[0];
  if (b === PASS && side(st, a) === 1) o[b].unshift(k); else o[b].push(k);
  return o;
};
export const moves = (st, s) => s.flatMap((_, a) => s.map((_, b) => [a, b])).filter(m => can(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const home = (st, s, i) => st.go[i] >= 0 && s[i].every(k => k === st.go[i]);
export const won = (st, s) => s.every((r, i) => (st.go[i] < 0 ? !r.length : home(st, s, i)));
export const key = s => s.map(r => r.join('')).join('|');
export const done = st => { const n = Array(9).fill(0); for (const r of st.start) for (const k of r) n[k]++; return st.go.map(k => (k < 0 ? [] : Array(n[k]).fill(k))); };
/** the shortest way home from s, looked for from both ends at once. Every move can be taken back, so the second search is a forward one too */
export function path(st, s, most = 500000, goals = [done(st)]) {
  const A = new Map([[key(s), null]]), B = new Map(goals.map(q => [key(q), null])); if (B.has(key(s))) return []; let a = [s], b = [...goals];
  const walk = (M, k) => { const W = []; for (; M.get(k); k = M.get(k)[0]) W.push(M.get(k)[1]); return W; };
  while (a.length && b.length && A.size + B.size < most) {
    const mine = a.length <= b.length, M = mine ? A : B, O = mine ? B : A, N = [];
    for (const x of mine ? a : b) for (const { m, s: t } of moves(st, x)) { const k = key(t); if (M.has(k)) continue; M.set(k, [key(x), m]); N.push(t); }
    const hit = N.find(t => O.has(key(t))); if (hit) return [...walk(A, key(hit)).reverse(), ...walk(B, key(hit)).map(([p, q]) => [q, p])]; if (mine) a = N; else b = N;
  }
  return null;
}
/** the next move: along the known way if s stands on it, else the shortest way home, and from too far away the shortest way back to the known one */
export function hint(st, s) {
  const road = new Map(), all = []; let z = fresh(st); for (const m of st.sol) { road.set(key(z), m); all.push(z); z = apply(st, z, m); }
  return road.get(key(s)) ?? (path(st, s, 12000) || path(st, s, 120000, [...all, z]))?.[0] ?? null;
}
