// يبحث عن مواضع الاكتشافات (mem وhide) في فصول المشي box وecho وtime، على الغرف نفسها، ثم يثبت أقصر حل ببحث كامل. node gen/hide.mjs <kind> <seconds>
import * as R from '../meet/rules.mjs'; import { STAGES } from '../meet/stages.mjs';
const [kind, sec] = process.argv.slice(2), base = STAGES.find(s => s.kind === kind), end = Date.now() + sec * 1000, rnd = n => Math.random() * n | 0; let best = -1;
const seek = (st, cap = 700000) => { const s0 = R.fresh(st), F = new Map([[R.key(s0), null]]), q = [s0]; for (let i = 0; i < q.length; i++) { if (i > cap) return null; const a = q[i], ka = R.key(a); if (R.won(st, a)) { const sol = [], ks = []; let k = ka, s = a; for (let f; (f = F.get(k)); k = f[0], s = f[2]) { sol.unshift(f[1]); ks.unshift(s.k); } return { sol, ks, n: F.size }; } for (const { m, s } of R.moves(st, a)) { const k = R.key(s); if (!F.has(k)) { F.set(k, [ka, m, a]); q.push(s); } } } return null; };
const near = (a, b) => Math.abs(a % 7 - b % 7) + Math.abs((a / 7 | 0) - (b / 7 | 0));
while (Date.now() < end) {
  const used = r => [...base.walls[r], base.at[r], base.rift, base.gate?.[r], base.plate?.[1 - r], ...(base.box || [])], cell = (r, no) => { for (;;) { const c = rnd(35); if (!used(r).includes(c) && !no.includes(c)) return c; } };
  const mem = kind !== 'box' ? [cell(0, []), cell(1, [])] : base.mem, st = { ...base, mem, hide: [cell(0, [mem[0]]), cell(1, [mem[1]])] };
  if ([0, 1].some(r => near(st.hide[r], st.at[r]) < 3 || near(st.hide[r], mem[r]) < 3 || near(st.hide[r], base.rift) < 2 || near(mem[r], st.at[r]) < 2)) continue;
  const f = seek(st); if (!f) continue; let steps = 0; const when = []; f.ks.forEach((k, i) => { const p = i ? f.ks[i - 1] : 0; if (k !== p) { steps++; when.push(i + 1); } }); if (steps < 4) continue; // أربع لحظات اكتشاف منفصلة في الحل نفسه
  if (f.sol.length > 20) continue; const gaps = when.map((w, i) => w - (when[i - 1] || 0)), v = f.sol.length + Math.min(...gaps) * 1.5; if (v > best) { best = v; console.log(f.sol.length, JSON.stringify({ mem: st.mem, hide: st.hide, sol: f.sol }), 'لحظات', when.join(), 'أوضاع', f.n); }
}
