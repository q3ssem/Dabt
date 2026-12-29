import * as R from '../beta/cross/rules.js'; import { rng, R_ } from './u.mjs'; import fs from 'fs';
const bfs = st => { const W = R.path(st, st.start, 900000); return W && { d: W.length, W, n: 0 }; };
// the easy trick: send a car home whenever its street is clean, else any move but the one back
const greedy = (st, r, lim) => { let s = R.fresh(st), last = null; for (let i = 0; i < lim; i++) { if (R.won(st, s)) return true; const M = R.moves(st, s).filter(x => !last || x.m[0] !== last[1] || x.m[1] !== last[0]); if (!M.length) return false; const h = M.filter(({ m: [a, b] }) => st.go[b] >= 0 && R.home(st, s, b) && s[a][R.front(st, s, a, b)] === st.go[b] && !(R.home(st, s, a))); const x = h.length ? h[0] : M[Math.floor(r() * M.length)]; last = x.m; s = x.s; } return R.won(st, s); };
const ONLY = process.argv[2]; const P = [ // map, caps, streets' kinds, how many of each, least moves wanted
  { map: 1, cap: [3, 3, 3, 3], go: [0, 1, -1, 2], num: [2, 3, 0, 2], lo: 9, hi: 12 },
  { map: 1, cap: [3, 3, 3, 3], go: [0, 1, -1, 2], num: [3, 3, 0, 3], lo: 14, hi: 16 },
  { map: 1, cap: [3, 3, 3, 3], go: [0, 1, 3, 2], num: [2, 3, 2, 2], lo: 15, hi: 20 },
  { map: 2, cap: [2, 3, 3, 2, 3, 3, 1], go: [-1, 0, 1, -1, 2, 3, -1], num: [0, 2, 2, 0, 2, 2, 0], lo: 16, hi: 22 },
  { map: 2, cap: [2, 3, 3, 2, 3, 3, 1], go: [-1, 0, 1, -1, 2, 3, -1], num: [0, 3, 3, 0, 3, 2, 0], lo: 18, hi: 34 } ];
const out = []; let seed = 11;
for (const p of ONLY ? [P[ONLY]] : P) { let best = null; const T = {}; const t0 = Date.now(); while (Date.now() - t0 < 45000) { const r = rng(++seed * 7919 % 2147483646 + 1), q = R_(r), cars = q.shuf(p.go.flatMap((k, i) => Array(p.num[i]).fill(k))), start = p.cap.map(() => []); for (const c of cars) { const o = start.map((x, i) => i).filter(i => start[i].length < p.cap[i] && i !== R.PASS); start[q.pick(o)].push(c); }
    const st = { map: p.map, cap: p.cap, go: p.go, start }; if (start.some((x, i) => x.length > 1 && R.home(st, start, i))) continue; const b = bfs(st); T[b ? b.d : 'x'] = (T[b ? b.d : 'x'] || 0) + 1; if (!b || b.d < p.lo || b.d > p.hi) continue; const g = rng(5); let w = 0; for (let i = 0; i < 200; i++) w += greedy(st, g, b.d * 2); const score = b.d - w / 4; if (!best || score > best.score) best = { score, w, st: { ...st, par: b.d, sol: b.W }, n: b.n }; }
  if (!best) { console.log('none for', JSON.stringify(p), JSON.stringify(T)); continue; } console.log('par', best.st.par, 'trick wins', best.w, '/200', JSON.stringify(T).slice(0, 160), JSON.stringify(best.st.start)); out.push(best.st); }
if (ONLY) out.unshift(...(await import('../beta/cross/stages.js')).default.slice(0, +ONLY)); fs.writeFileSync('../beta/cross/stages.js', 'export default [\n' + out.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];\n');
