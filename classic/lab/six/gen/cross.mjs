// boards of the crossing: the ones that ask for the most moves
import * as R from '../beta/cross/rules.js'; import { rng, R_ } from './u.mjs'; import fs from 'fs';
// go: which street lets each kind out. No two of them lead the same way, so an arrow on a car says it all
const WANT = [
  { map: 1, cap: [3, 3, 3, 3], go: [0, 1, -1, 2], n: 7, par: [9, 11] }, { map: 1, cap: [3, 3, 3, 3], go: [0, 1, 3, 2], n: 8, par: [12, 14] }, { map: 1, cap: [3, 3, 3, 3], go: [0, 1, 3, 2], n: 9, par: [15, 18] },
  { map: 2, cap: [2, 3, 3, 2, 3, 3], go: [0, 1, -1, 2, -1, 3], n: 12, par: [17, 20] }, { map: 2, cap: [2, 3, 3, 2, 3, 3], go: [0, 1, -1, 2, -1, 3], n: 13, par: [20, 26] }];
const res = [];
// the plain player: home if the way is open, else the front car that hides most is put where there is room
const plain = (st, r) => { let s = R.fresh(st), n = 0, last = ''; while (!R.won(st, s) && n < 200) { const M = R.moves(st, s), O = M.filter(x => R.leaves(st, s, ...x.m)), L = O.length ? O : M.filter(x => R.key(x.s) !== last); const x = (L.length ? L : M)[r() * (L.length || M.length) | 0]; last = R.key(s); s = x.s; n++; } return n; };
WANT.forEach((w, wi) => {
  const r = rng(9001 + wi * 611), { int, shuf } = R_(r), S = w.cap.length, kinds = w.go.filter(k => k >= 0).length, t0 = Date.now(); let best = null, seen = 0;
  while (Date.now() - t0 < 45000) {
    const make = () => { const s = Array.from({ length: S }, () => []); shuf(Array.from({ length: w.n }, (_, i) => i % kinds)).forEach(k => { const c = shuf(s.map((_, i) => i)).find(i => s[i].length < w.cap[i]); s[c].push(k); }); return s; };
    const st = { map: w.map, cap: w.cap, go: w.go, start: make() }, score = q => { if (R.left(R.fresh(q)) !== w.n) return null; const p = R.path(q, R.fresh(q), 60000); seen++; return p; }; let p = score(st); if (!p) continue;
    for (let t = 0; t < 60 && p.length < w.par[1]; t++) { const n = st.start.map(q => [...q]), f = n.map((q, i) => i).filter(i => n[i].length), a = f[int(f.length)], b = int(S); if (r() < .5) { const x = int(n[a].length), y = int(n[b].length || 1); if (n[b].length) [n[a][x], n[b][y]] = [n[b][y], n[a][x]]; } else if (a !== b && n[b].length < w.cap[b]) n[b].splice(int(n[b].length + 1), 0, n[a].splice(int(n[a].length), 1)[0]); const q = score({ ...st, start: n }); if (q && q.length >= p.length) { st.start = n; p = q; } }
    if (p.length <= w.par[1] && (!best || p.length > best.sol.length)) best = { st: { ...st, start: st.start.map(q => [...q]) }, sol: p }; if (best && best.sol.length === w.par[1]) break;
  }
  if (!best) return console.log(wi + 1, 'none'); const N = Array.from({ length: 300 }, () => plain(best.st, r)).sort((a, b) => a - b); res.push({ ...best.st, par: best.sol.length, sol: best.sol });
  console.log(wi + 1, 'cars', w.n, 'par', best.sol.length, 'plain player best', N[0], 'middle', N[150], 'seen', seen);
});
if (res.length === WANT.length) fs.writeFileSync(new URL('../beta/cross/stages.js', import.meta.url), 'export default [\n' + res.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];\n');
