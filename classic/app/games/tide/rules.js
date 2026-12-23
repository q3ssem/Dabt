// Stepping stones on a six-beat tide. Plan where to stand and when.
// The rules alone: no drawing, no sound, no words.
export const W = 5, H = 8, N = 40, LOW = 40, TOP = 41;
export const up = (st, p, t) => p >= N || (st.tide[p] >> (t % 6) & 1) === 1;
export function next(st, s, z) { // one beat; null if the step is impossible
  const { p, t, got } = s, n = t + 1, all = (1 << st.pearls.length) - 1;
  if (z === TOP) { if (p >= W || got !== all) return null; }
  else if (z === LOW) { if (p !== LOW && (p < N - W || p >= N)) return null; }
  else { if (p === LOW ? z < N - W : p >= N || (p !== z && Math.abs(p % W - z % W) + Math.abs((p / W | 0) - (z / W | 0)) !== 1)) return null; if (!up(st, z, n)) return null; }
  const i = st.pearls.indexOf(z); return { p: z, t: n, got: i >= 0 ? got | 1 << i : got };
}
export const steps = p => p === LOW ? [LOW, 35, 36, 37, 38, 39] : [p, ...(p % W ? [p - 1] : []), ...(p % W < W - 1 ? [p + 1] : []), p < W ? TOP : p - W, p >= N - W ? LOW : p + W];
export function route(st, s0) {
  const key = s => (s.p * 6 + s.t % 6) * 8 + s.got, from = new Map([[key(s0), null]]), q = [s0];
  for (const s of q) { if (s.p === TOP) { const o = []; let k = s; while (k !== s0) { o.unshift(k.p); k = from.get(key(k)); } return o; } for (const z of steps(s.p)) { const n = next(st, s, z); if (n && !from.has(key(n))) { from.set(key(n), s); q.push(n); } } }
  return null;
}
