// Rope ferry: seat the passengers, keep the raft level, pull it along the rope with a finger.
// The rules alone: no drawing, no sound, no words.
export const WT = { wolf: 3, sheep: 3, dog: 3, fox: 2, cat: 2, hen: 1, mouse: 1, grass: 1, corn: 1, cheese: 1 };
export const FOES = [['wolf', 'sheep'], ['wolf', 'hen'], ['fox', 'hen'], ['dog', 'cat'], ['dog', 'fox'], ['cat', 'mouse'], ['sheep', 'grass'], ['hen', 'corn'], ['mouse', 'cheese']];
export const THING = { grass: 1, corn: 1, cheese: 1 }, NEXT = [[0, 1], [2, 3], [0, 2], [1, 3]];
export const foe = (a, b) => FOES.find(f => (f[0] === a && f[1] === b) || (f[0] === b && f[1] === a)) || null;
export function seats(it, lim) { // every legal load: one good seating for each
  const n = it.length, w = it.map(k => WT[k]), I = [-1, ...it.keys()], bad = (a, b) => a >= 0 && b >= 0 && foe(it[a], it[b]), v = x => x < 0 ? 0 : w[x], ok = new Map([[0, [-1, -1, -1, -1]]]);
  for (const a of I) for (const b of I) for (const c of I) for (const d of I) { const s = [a, b, c, d].filter(x => x >= 0); if (!s.length || new Set(s).size !== s.length || bad(a, b) || bad(c, d) || bad(a, c) || bad(b, d) || Math.abs(v(a) + v(c) - v(b) - v(d)) > 1 || s.reduce((t, x) => t + w[x], 0) > lim) continue; const m = s.reduce((m, x) => m | 1 << x, 0); if (!ok.has(m)) ok.set(m, [a, b, c, d]); }
  return ok; }
export function route(st, on, at) { const { it, N, lim } = st, n = it.length, ok = seats(it, lim), P = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (foe(it[i], it[j])) P.push(1 << i | 1 << j);
  const safe = m => P.every(p => (m & p) !== p), full = (1 << n) - 1, p0 = Array(N).fill(0); on.forEach((r, i) => { p0[r] |= 1 << i; }); const key = (p, r) => p.join() + '/' + r, seen = new Set([key(p0, at)]); let q = [{ p: p0, r: at }];
  while (q.length) { const z = []; for (const s of q) for (const t of [s.r - 1, s.r + 1]) { if (t < 0 || t >= N) continue; for (const [m, c] of ok) { if (m & ~s.p[s.r] || !safe(s.p[s.r] & ~m)) continue; const p = s.p.slice(); p[s.r] &= ~m; p[t] |= m; const k = key(p, t); if (seen.has(k)) continue; seen.add(k); const x = { p, r: t, c, m, from: s }; if (p[N - 1] === full) { const o = []; for (let y = x; y.from; y = y.from) o.unshift({ c: y.c, m: y.m, t: y.r }); return o; } z.push(x); } } q = z; } return null; }
