// boards of the crossing: streets to empty with one place of the yard to spare for nobody
import * as R from '../beta/cross/rules.js'; import { rng, R_ } from './u.mjs'; import fs from 'fs';
const WANT = [ // map, streets that have cars, boards, kinds, cars, yard, about how often chance should win
  { map: 1, ins: [0, 1, 3], outs: [2, 1], kinds: 3, n: 8, yard: 2, luck: .12 },
  { map: 1, ins: [0, 1, 2, 3], outs: [0, 2, 3], kinds: 4, n: 12, yard: 2, luck: .03 },
  { map: 1, ins: [0, 1, 2, 3], outs: [0, 1, 3], kinds: 5, n: 14, yard: 3, luck: .008 },
  { map: 2, ins: [1, 2, 3, 4, 5], outs: [0, 1, 4, 5], kinds: 5, n: 14, yard: 2, luck: .004 },
  { map: 2, ins: [0, 1, 2, 3, 4, 5], outs: [0, 2, 3, 4], kinds: 6, n: 16, yard: 3, luck: .001 }];
const CAP = { 1: [4, 3, 3, 4], 2: [2, 3, 3, 2, 3, 3] };
// players: luck (any move, but out when it can), and the careful one: out if it can, else the car that is asked for soonest
const play = (st, r, smart) => { let s = R.fresh(st); for (;;) { if (R.won(st, s)) return true; const M = R.moves(st, s); if (!M.length) return false; const O = M.filter(x => x.m[1] < R.YARD); let x; if (O.length) x = O[r() * O.length | 0]; else if (!smart) x = M[r() * M.length | 0]; else { const val = m => { const a = m[0], k = R.who(st, s, a), nx = st.in[a][s.i[a] + 1] ?? -1, wants = st.out.map((_, b) => R.asks(st, s, b)); if (wants.includes(nx)) return -10 + r(); return Math.min(...st.out.map((q, b) => { const i = q.indexOf(k, s.o[b]); return i < 0 ? 9 : i - s.o[b]; })) + r(); }; x = M.map(x => [val(x.m), x]).sort((a, b) => a[0] - b[0])[0][1]; } s = x.s; } };
// can it be emptied at all? a car that only one board asks for may as well go at once, so there is no choice there
const able = (st, yard) => { const T = { ...st, yard }, seen = new Set(), go = s => { for (;;) { if (R.won(T, s)) return true; const M = R.moves(T, s); const f = M.find(x => x.m[1] < R.YARD && M.filter(q => q.m[1] < R.YARD && R.who(T, s, q.m[0]) === R.who(T, s, x.m[0])).every(q => q.m[1] === x.m[1])); if (f) { s = f.s; continue; } const k = R.key(s); if (seen.has(k)) return false; seen.add(k); return M.some(x => go(x.s)); } }; return go(R.fresh(T)); };
const res = [];
const copy = st => ({ ...st, in: st.in.map(q => [...q]), out: st.out.map(q => [...q]) });
WANT.forEach((w, wi) => {
  const r = rng(4001 + wi * 977), { int, shuf } = R_(r), cap = CAP[w.map], S = w.map === 1 ? 4 : 6; let best = null;
  const rate = (st, n, smart) => { let c = 0; for (let i = 0; i < n; i++) c += play(st, r, smart); return c / n; };
  // two cars change places in the rows or on the boards, and the change stays if the board can still be emptied and chance wins less
  for (let go = 0; go < 14; go++) {
    let st; for (;;) { const A = shuf(Array.from({ length: w.n }, (_, i) => i % w.kinds)), B = shuf(A), I = Array.from({ length: S }, () => []), O = Array.from({ length: S }, () => []); let ok = true; A.forEach((k, i) => { const c = i < w.ins.length ? w.ins[i] : shuf(w.ins).find(q => I[q].length < cap[q]); if (c === undefined) ok = false; else I[c].push(k); }); B.forEach((k, i) => O[w.outs[i % w.outs.length]].push(k)); st = { map: w.map, yard: w.yard, in: I, out: O }; if (ok && able(st, w.yard)) break; }
    const score = q => Math.abs(rate(q, 300) - w.luck) + rate(q, 200, true) * .5; let v = score(st);
    for (let t = 0; t < 260; t++) { const n = copy(st), side = r() < .5 ? n.in : n.out, full = side.map((q, i) => i).filter(i => side[i].length), a = full[int(full.length)], b = full[int(full.length)], x = int(side[a].length), y = int(side[b].length); if (side[a][x] === side[b][y]) continue; [side[a][x], side[b][y]] = [side[b][y], side[a][x]]; if (!able(n, w.yard)) continue; const u = score(n); if (u <= v) { v = u; st = n; } }
    const L = rate(st, 4000), G = rate(st, 2000, true), V = Math.abs(L - w.luck) + G * .5; if (!best || V < best.V) best = { V, st, L, G };
  }
  const sol = R.path(best.st, R.fresh(best.st)); res.push({ ...best.st, par: sol.length, sol }); console.log(wi + 1, 'cars', w.n, 'par', sol.length, 'waits', sol.filter(m => m[1] >= R.YARD).length, 'chance', best.L, 'careful', best.G, 'with a place less', able(best.st, w.yard - 1));
});
if (res.length === WANT.length) fs.writeFileSync(new URL('../beta/cross/stages.js', import.meta.url), 'export default [\n' + res.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n];\n');
