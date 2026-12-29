// boards of the crossing: the ones where the plain ways to choose run out of signals
import * as R from '../beta/cross/rules.js'; import { rng, R_ } from './u.mjs'; import fs from 'fs';
const WANT = [
  { map: 1, len: [2, 2, 2, 2], outs: [0, 1, 2, 3], luck: .3 }, { map: 1, len: [3, 3, 3, 3], outs: [0, 1, 2, 3], luck: .1 }, { map: 1, len: [4, 3, 3, 4], outs: [0, 1, 2, 3], luck: .03 },
  { map: 2, len: [2, 2, 2, 2, 2, 2], outs: [0, 1, 3, 5], luck: .03 }, { map: 2, len: [2, 3, 3, 2, 3, 3], outs: [0, 1, 3, 5], luck: .005 }];
// players who fill every signal: by chance, and one who always lets as many pass as can
const sets = (st, s) => { const all = st.in.map((_, i) => i).filter(i => R.exit(st, s, i) >= 0), o = []; const go = (x, k) => { const J = all.filter(i => i >= k && x.p[i] === s.p[i] && R.joins(st, x, i)); if (x.g.length) o.push(x); for (const i of J) go(R.apply(st, x, i), i + 1); }; go({ p: s.p, g: [], n: 0 }, 0); return o; };
const play = (st, r, most) => { let s = R.fresh(st), n = 0; while (!R.won(st, s)) { n++; if (most) { const A = sets(st, s), m = Math.max(...A.map(x => x.g.length)), B = A.filter(x => x.g.length === m); s = { ...B[r() * B.length | 0], g: [], n: 0 }; } else { let x = { p: s.p, g: [], n: 0 }; for (;;) { const J = st.in.map((_, i) => i).filter(i => R.exit(st, x, i) >= 0 && R.joins(st, x, i)); if (!J.length) break; x = R.apply(st, x, J[r() * J.length | 0]); } s = { ...x, g: [] }; } } return n; };
const res = [];
WANT.forEach((w, wi) => {
  const r = rng(5003 + wi * 733), { int, pick } = R_(r), t0 = Date.now(); let best = null;
  const least = q => { const b = R.best(q, { p: q.in.map(() => 0), g: [], n: 0 }); return b.v + 1; }, rate = (q, m, n, k) => { let c = 0; for (let i = 0; i < n; i++) c += play(q, r, m) <= k; return c / n; };
  const score = q => { const k = least(q); return { k, v: Math.abs(rate(q, false, 120, k) - w.luck) + rate(q, true, 40, k) * (wi ? .6 : .1) }; };
  while (Date.now() - t0 < 30000) {
    let q = { map: w.map, in: w.len.map((n, i) => Array.from({ length: n }, () => pick(w.outs.filter(o => o !== i)))) }, z = score(q);
    for (let t = 0; t < 70; t++) { const n = { map: q.map, in: q.in.map(x => [...x]) }, a = int(n.in.length), b = int(n.in[a].length); n.in[a][b] = pick(w.outs.filter(o => o !== a)); if (w.outs.some(o => n.in.flat().filter(x => x === o).length < 1)) continue; const y = score(n); if (y.v <= z.v) { q = n; z = y; } }
    const L = rate(q, false, 3000, z.k), G = rate(q, true, 500, z.k), V = Math.abs(L - w.luck) + G * (wi ? .6 : .1); if (!best || V < best.V) best = { V, q, k: z.k, L, G };
  }
  const st = { ...best.q, max: best.k }; let s = R.fresh(st); const sol = []; while (!R.won(st, s)) { const m = R.hint(st, s); sol.push(m); s = R.apply(st, s, m); }
  res.push({ ...st, par: sol.length, sol }); console.log(wi + 1, 'cars', sol.length, 'signals', st.max, 'used', s.n, 'chance', best.L, 'as many as can', best.G);
});
fs.writeFileSync(new URL('../beta/cross/stages.js', import.meta.url), 'export default [\n' + res.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];\n');
