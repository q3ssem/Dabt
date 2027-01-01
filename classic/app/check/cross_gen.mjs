// makes the stages of the quiet way that carry a wedding or an ambulance: node check/cross_gen.mjs
import * as R from '../games/cross/rules.js';
let seed = 20270101; const r = () => { seed = seed + 0x6d2b79f5 | 0; let v = Math.imul(seed ^ seed >>> 15, 1 | seed); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; }, d = n => Math.floor(r() * n);
const LEN = (N, W, E, S) => [N, W, E, S], sol = st => { let s = R.fresh(st); const L = []; while (!R.won(st, s)) { const b = R.best(st, s); if (b.v >= 99) return null; L.push(b.m); s = R.apply(st, s, b.m); } return L; };
// how often one who touches whatever may go at no cost, and else anything, gets through
const luck = st => { let w = 0; for (let k = 0; k < 400; k++) { let s = R.fresh(st); for (;;) { if (R.won(st, s)) { w++; break; } const m = R.moves(st, s); if (!m.length) break; const j = m.filter(x => x.s.n === s.n), q = j.length ? j : m; s = q[d(q.length)].s; } } return w / 400; };
const PLAN = [ // place, cars in each street, pairs, ambulance, luck from, to
  [1, LEN(3, 2, 2, 3), 1, 0, .25, .5], [1, LEN(3, 3, 3, 3), 1, 0, .12, .3], [2, LEN(4, 3, 2, 4), 2, 0, .06, .18], [3, LEN(4, 3, 3, 4), 2, 0, .03, .1], [4, LEN(5, 3, 3, 4), 2, 0, .01, .05],
  [5, LEN(3, 2, 3, 3), 0, 1, .2, .45], [5, LEN(4, 3, 2, 4), 0, 1, .08, .22], [6, LEN(4, 3, 3, 4), 0, 1, .03, .12], [6, LEN(5, 3, 3, 4), 1, 1, .012, .05], [6, LEN(5, 3, 3, 5), 2, 1, .003, .025]];
const out = []; for (const [place, n, P, A, lo, hi] of PLAN) for (let t = 0; ; t++) {
  const st = { map: 1, place, in: n.map((c, a) => Array.from({ length: c }, () => { let b = d(3); return b >= a ? b + 1 : b; })) };
  if (P) { st.pair = []; const used = new Set(); for (let g = 0; g < 40 && st.pair.length < P; g++) { const a = d(4), b = d(4); if (a === b) continue; const i = d(n[a]), j = d(n[b]); if (used.has(a + '.' + i) || used.has(b + '.' + j) || i + j < 1 || R.touch(st, [a, st.in[a][i]], [b, st.in[b][j]])) continue; st.pair.push([[a, i], [b, j]]); used.add(a + '.' + i).add(b + '.' + j); } if (st.pair.length < P) continue; }
  if (A) { const a = d(4), i = 1 + d(n[a] - 1); if (st.pair?.some(q => q.some(([x, y]) => x === a && y === i))) continue; st.amb = [a, i, 0]; let ok = false; for (let by = i + 1; by < 9 && !ok; by++) { st.amb = [a, i, by]; if (R.best({ ...st }, R.fresh(st)).v < 99) ok = true; } if (!ok) continue; }
  const b = R.best(st, R.fresh(st)); if (b.v >= 99) continue; st.max = b.v + 1; if (st.amb && st.amb[2] >= st.max - 1) continue; const L = sol(st); if (!L) continue; st.par = L.length; st.sol = L; const u = luck(st); if (u < lo || u > hi) continue;
  if (out.length === 0) st.tip = 'جديد: سيارتان من موكب واحد، عليهما شريط بلون واحد. المس إحداهما فتمشيان معًا'; if (out.length === 5) st.tip = 'جديد: إسعاف فوقه رقم. أخرجه قبل أن تنتهي هذه الإشارات'; out.push(st); console.error(out.length, t, u, 'max', st.max, JSON.stringify(st.pair), JSON.stringify(st.amb)); break; }
console.log(out.map(s => '  ' + JSON.stringify(s)).join(',\n'));
