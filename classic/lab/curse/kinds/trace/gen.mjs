// boards for the trace: node gen.mjs seed seconds [least]. A set of prints is laid down first, the arms are asked to stand as it makes them, and the player begins from the farthest place
import * as R from './rules.js'; import { dice, spread, solve } from '../search.mjs';
const [seed, secs, LOW = 9] = process.argv.slice(2).map(Number), { i: ri, of, r } = dice(seed), t1 = Date.now() + secs * 1000, W = 11, seen = new Set();
const print = n => { let t = ''; while (t.length < n) t += r() < .5 ? '.' : r() < .5 ? 'u' : 'd'; return t; };
while (Date.now() < t1) {
  const rows = 3 + ri(2), prints = []; for (let q = 0; q < rows; q++) { if (q === 0) { const a = 2 + ri(2), b = 2 + ri(2), x = ri(W - a - b + 1), y = x + a + ri(W - a - b - x + 1); prints.push({ row: 0, teeth: print(a), at: x }, { row: 0, teeth: print(b), at: y }); } else { const n = 4 + ri(4); prints.push({ row: q, teeth: print(n), at: ri(W - n + 1) }); } }
  if (prints.some(p => !/[ud]/.test(p.teeth) || p.teeth.length > 3 && (p.teeth.match(/[ud]/g) || []).length < 2)) continue; const st = { need: '.ooooooooo.', prints }, s = R.fresh(st); if (prints.some((_, i) => R.jam(st, s, i, s[i]))) continue;
  const L = [...st.need].map((c, i) => c === '.' ? c : R.stands(st, s, i)), hollow = L.map((c, i) => c === 'o' ? i : -1).filter(i => i > 1 && i < W - 2); if (!hollow.length || L.filter(c => c === 'u').length < 2 || L.filter(c => c === 'd').length < 2) continue; L[of(hollow)] = 'x'; st.need = L.join('');
  const far = spread(R, st, s, 40000); if (!far) continue; const wins = far.filter(a => R.won(st, a.s)).length; if (wins !== 1) continue;
  const only = far.filter(a => a.s[a.s.length - 1] === 0), end = only[only.length - 1]; if (end.d + 1 < LOW || end.d + 1 > 15) continue; const z = of(only.filter(a => a.d === end.d)).s; prints.forEach((p, i) => { p.at = z[i]; });
  // a tooth that changes nothing is taken off
  for (const p of prints) for (let k = 0; k < p.teeth.length; k++) if (p.teeth[k] !== '.') { const was = p.teeth; p.teeth = was.slice(0, k) + '.' + was.slice(k + 1); const v = solve(R, st); if (!(v.wins === 1 && v.par >= end.d + 1)) p.teeth = was; }
  const v = solve(R, st), used = prints.map((_, i) => v.sol.filter(m => m[0] === i).length); if (v.wins !== 1 || v.par < LOW || v.par > 15 || v.size < 400 || Math.min(...used) < 1 || prints.some(p => !/[ud]/.test(p.teeth))) continue;
  const id = JSON.stringify(st); if (seen.has(id)) continue; seen.add(id); console.log(JSON.stringify({ par: v.par, size: v.size, ways: v.ways, wide: +v.wide.toFixed(1), used, st: { par: v.par, ...st, sol: v.sol } }));
}
