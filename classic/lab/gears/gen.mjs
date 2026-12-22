// خزنة التروس: المولّد. الاستعمال: node gen.mjs ثوانٍ بذرة أقفال تروس_مثبتة زائد أقل_حل أعلى_حل > ملف
import * as R from './rules.mjs';
const [secs, sd, locks, bolts, extra, lo, hi] = process.argv.slice(2).map(Number); let seed = sd; const { BW, BH } = R;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => rnd() * n | 0;
/** كل الحلول بلا ترس زائد: ننمو من المقبض ترسًا ترسًا، ونقطع عند التعارض أو دوران قفل بعكس سهمه (كلاهما لا يُصلحه ترس إضافي) */
export function solve(st, cap = 3, lim = 60000) {
  const out = [], s = R.fresh(st), no = new Set; let nodes = 0;
  (function go() { if (out.length >= cap || ++nodes > lim) return; const { g, jam, driven } = R.run(st, s); if (jam || st.want.some((d, i) => g[i + 1].dir === -d)) return;
    if (st.want.every((d, i) => g[i + 1].dir === d)) { if (s.every((k, i) => { if (k < 0) return true; s[i] = -1; const w = R.won(st, s); s[i] = k; return !w; })) out.push(s.slice()); return; }
    const L = R.left(st, s); for (let i = 0; i < s.length; i++) for (let k = 0; k < 3; k++) { const c = i * 3 + k; if (L[k] < 1 || no.has(c) || s[i] >= 0) continue; const [x, y] = st.pegs[i], me = { x, y, r: R.R[k] }; if (!driven.some(a => R.mesh(a, me)) || !R.fits(st, s, i, k)) continue; s[i] = k; go(); s[i] = -1; no.add(c); go(); no.delete(c); return; } })();
  return { out, nodes, full: nodes <= lim };
}
const end = Date.now() + secs * 1000, res = []; let tries = 0;
while (Date.now() < end) {
  const N = hi + bolts + 2, cr = [60 + ri(BW - 120), BH - 52], G = [{ x: cr[0], y: cr[1], r: 32, dir: 1 }];
  const ok = (x, y, r, par, gap = 6) => x > r + 7 && x < BW - r - 7 && y > r + 7 && y < BH - r - 7 && G.every(g => g === par || Math.hypot(g.x - x, g.y - y) > g.r + r + gap);
  let fail = 0; while (G.length < N + 1 && fail < 300) { const par = G[Math.max(0, G.length - 1 - ri(5))], k = ri(3), r = R.R[k], a = rnd() * 6.2832, x = par.x + Math.cos(a) * (par.r + r), y = par.y + Math.sin(a) * (par.r + r); if (!ok(x, y, r, par)) { fail++; continue; } G.push({ x, y, r, k, dir: -par.dir, par }); }
  const leaf = G.filter(g => g.par && !G.some(q => q.par === g)), L = []; for (let t = 0; t < 300 && L.length < locks; t++) { const par = leaf[ri(leaf.length)]; if (!par || L.some(l => l.par === par)) continue; const a = rnd() * 6.2832, x = par.x + Math.cos(a) * (par.r + 32), y = par.y + Math.sin(a) * (par.r + 32); if (!ok(x, y, 32, par)) continue; const l = { x, y, r: 32, dir: -par.dir, par }; G.push(l); L.push(l); } if (L.length < locks) continue;
  if (new Set(L.map(l => l.dir)).size < 2) continue; const need = new Set; for (const l of L) for (let g = l; g; g = g.par) need.add(g); let use = G.filter(g => need.has(g) && g.k !== undefined); if (use.length < lo || use.length > hi + bolts) continue; tries++;
  const f2 = v => +v.toFixed(2), fixed = [cr, ...L.map(l => [f2(l.x), f2(l.y)])], bolt = []; const inner = use.filter(g => g.par !== G[0]); const nb = Math.min(bolts, 1 + ri(bolts)); for (let i = 0; bolts && i < nb; i++) { const g = inner.splice(ri(inner.length), 1)[0]; if (!g) break; bolt.push([f2(g.x), f2(g.y), g.k]); use = use.filter(q => q !== g); }
  if (use.length < lo || use.length > hi) continue; const placed = [...use, ...L, G[0], ...G.filter(g => bolt.some(b => b[0] === f2(g.x) && b[1] === f2(g.y)))];
  // ترس مثبت مضلِّل خارج الحل
  for (let t = 0; t < 200 && bolt.length < bolts; t++) { const k = ri(3), r = R.R[k], x = 40 + rnd() * (BW - 80), y = 40 + rnd() * (BH - 140); if (x < r + 7 || x > BW - r - 7 || y < r + 7 || !placed.every(g => Math.hypot(g.x - x, g.y - y) > g.r + r + 6)) continue; bolt.push([f2(x), f2(y), k]); placed.push({ x, y, r }); }
  const pegs = use.map(g => [f2(g.x), f2(g.y)]), sol0 = use.map(g => g.k), stat = [...fixed.map(([x, y]) => [x, y, 32]), ...bolt.map(([x, y, k]) => [x, y, R.R[k]])];
  // محاور مضلِّلة: تتعشّق مع شيء موجود، وبلا مسافات ملتبسة (شبه تعشّق)
  const murky = (x, y) => { let n = 0; for (let k = 0; k < 3; k++) { for (const [u, v, r] of stat) { const d = Math.hypot(u - x, v - y) - r - R.R[k]; if (d > R.TOL && d < 3) n++; } for (const [u, v] of pegs) for (let q = 0; q < 3; q++) { const d = Math.hypot(u - x, v - y) - R.R[q] - R.R[k]; if (d > R.TOL && d < 2.2) n++; } } return n; };
  const want = 4 + ri(4) + (extra ? 1 : 0); for (let t = 0; t < 1500 && pegs.length < use.length + want; t++) { const g = placed[ri(placed.length)], k = ri(3), a = rnd() * 6.2832, x = f2(g.x + Math.cos(a) * (g.r + R.R[k])), y = f2(g.y + Math.sin(a) * (g.r + R.R[k])); if (x < 34 || y < 34 || x > BW - 34 || y > BH - 34 || pegs.some(p => Math.hypot(p[0] - x, p[1] - y) < 29) || stat.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + 25) || murky(x, y) > 1) continue; pegs.push([x, y]); sol0.push(-1); }
  const stock = [0, 1, 2].map(k => sol0.filter(v => v === k).length); for (let i = 0; i < extra; i++) stock[ri(3)]++; const st = { fixed, bolt, pegs, stock, want: L.map(l => l.dir) }; if (!R.won(st, sol0)) continue;
  const q = solve(st); if (!q.full || q.out.length !== 1) continue; const best = q.out[0], par = best.filter(k => k >= 0).length; if (par < lo || par > hi) continue;
  // كم ترسًا مثبتًا يعمل فعلًا في الحل
  const live = R.run(st, best).driven.filter(a => a.bolt).length, perm = pegs.map((_, i) => i).sort(() => rnd() - .5), P = perm.map(i => pegs[i]), B = perm.map(i => best[i]); const o = { par, ...st, pegs: P }, ord = R.run(o, B).driven.filter(a => a.peg !== undefined).map(a => [a.peg, a.k]); if (ord.length !== par) continue;
  const fill = Math.max(...P.map(p => p[1]), ...fixed.map(p => p[1])) - Math.min(...fixed.map(p => p[1])), wide = Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])); res.push({ q: Math.log2(q.nodes) * 2 + new Set(ord.map(m => m[1])).size * 1.5 + live * 2 + fill / 100 + wide / 100, nodes: q.nodes, live, ...o, sol: ord });
}
res.sort((a, b) => b.q - a.q); console.log(JSON.stringify(res.slice(0, 60))); const h = {}; res.forEach(o => h[o.par] = (h[o.par] || 0) + 1); console.error([locks, bolts, extra].join(), 'tries', tries, 'ok', res.length, JSON.stringify(h), res[0] && [res[0].nodes, res[0].live, res[0].pegs.length]);
