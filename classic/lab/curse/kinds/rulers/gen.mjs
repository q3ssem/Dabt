// boards for the rulers: node gen.mjs seed seconds [least]. It begins from the tips in the hole and goes out as far as it can; what is farthest is where the player begins
import * as R from './rules.js'; import { dice, spread, solve } from '../search.mjs';
const [seed, secs, LOW = 9] = process.argv.slice(2).map(Number), { i: ri, of, r } = dice(seed), t1 = Date.now() + secs * 1000, seen = new Set();
const back = (c, d, n) => { while (n-- && c >= 0) c = R.next(c, (d + 3) % 6); return c; };
while (Date.now() < t1) {
  const hole = (2 + ri(4)) * R.W + 1 + ri(5), ways = [0, 1, 2, 3, 4, 5].sort(() => r() - .5).slice(0, 3), st = { pegs: [], hole, rulers: [] }; let ok = true;
  for (const d of ways) { const len = 2 + ri(4), c = back(hole, d, len); if (c < 0) { ok = false; break; } const e = of([0, 1, 2, 3, 4, 5].filter(e => e % 3 !== d % 3)), rail = [c]; const n = 2 + ri(3); let a = c, b = c; for (let z = 0; z < 8 && rail.length <= n; z++) { if (r() < .5) { const x = R.next(a, e); if (x >= 0) { rail.push(x); a = x; } } else { const x = R.next(b, (e + 3) % 6); if (x >= 0) { rail.unshift(x); b = x; } } } if (rail.length < 3) { ok = false; break; } const k = rail.indexOf(c), stops = rail.map((_, i) => i).filter(i => i === k || i === 0 || i === rail.length - 1); st.rulers.push({ len, rail, stops, at: [k, d] }); }
  if (!ok || new Set(st.rulers.map(x => x.len)).size < 2) continue; const rails = st.rulers.flatMap(x => x.rail); if (new Set(rails).size !== rails.length || rails.includes(hole)) continue;
  const lie = new Set(st.rulers.flatMap((_, i) => R.lies(st, i, ...st.rulers[i].at))); if (lie.size !== st.rulers.reduce((n, x) => n + x.len, 0) + 1) continue;
  const room = [...Array(R.A).keys()].filter(c => !lie.has(c) && !rails.includes(c)); for (let n = 2 + ri(4); n-- && room.length;) st.pegs.push(room.splice(ri(room.length), 1)[0]);
  const far = spread(R, st, R.fresh(st)); if (!far) continue; const end = far[far.length - 1]; if (end.d < LOW || end.d > 15) continue;
  const all = far.filter(a => a.d === end.d), s = of(all).s; st.rulers.forEach((x, i) => { x.at = [s[2 * i], s[2 * i + 1]]; });
  for (let i = st.pegs.length; i--;) { const p = { ...st, pegs: st.pegs.filter((_, j) => j !== i) }, v = solve(R, p); if (v.par >= end.d && v.wins === 1) st.pegs = p.pegs; }
  const v = solve(R, st), used = st.rulers.map((_, i) => v.sol.filter(m => m[0] === i).length); if (v.wins !== 1 || v.par < LOW || v.par > 15 || v.size < 400 || Math.min(...used) < 2) continue;
  const id = JSON.stringify([st.pegs, st.rulers]); if (seen.has(id)) continue; seen.add(id);
  console.log(JSON.stringify({ par: v.par, size: v.size, ways: v.ways, wide: +v.wide.toFixed(1), used, st: { par: v.par, ...st, sol: v.sol } }));
}
