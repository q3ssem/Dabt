// يثبت كل مرحلة ببحث كامل بقواعد اللعب نفسها، ويثبت أن الجحر والذيل الحجري يغيّران الحل فعلًا.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = STAGES.length === 20 ? 0 : 1; const len = st => { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) return [e, D.size]; for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return [null, D.size]; };
STAGES.forEach((st, i) => {
  const err = m => { bad++; console.log('خطأ', i + 1, m); }, one = a => new Set(a).size === a.length, h = st.hole || [], near = (p, q) => [0, 1, 2, 3].some(d => R.step(st, p, d) === q);
  for (const [n, set] of [['البداية', st.at], ['النقوش', st.goal]]) { const c = [...set.flat(), ...st.walls, ...h]; if (!one(c)) err(n + ' متداخلة'); if (set.some(a => a.some((p, j) => j && !near(p, a[j - 1])))) err(n + ' مقطوعة'); } if (st.goal.some((a, j) => a.length !== st.at[j].length)) err('الأطوال');
  let s = R.fresh(st); const used = st.at.map(() => 0); for (const m of st.sol) { if (!R.ends(st, m[0]).includes(m[1]) || !R.drags(st, s, m[0], m[1]).some(x => x.m[2].join() === m[2].join())) return err('سحبة غير قانونية'); used[m[0]]++; s = R.apply(st, s, m); } if (!R.won(st, s) || st.sol.length !== st.par) err('الحل'); if (Math.min(...used) < 2) err('أفعى بلا دور');
  const [d, n] = len(st); if (d !== st.par) err('أقصر حل ' + d); let t = ''; if (st.hole) { const e = len({ ...st, hole: undefined, walls: [...st.walls, ...h] })[0]; if (e !== null && e <= d) err('الجحر بلا أثر'); t += `، بلا جحر ${e ?? 'لا حل'}`; } if (st.heavy) { const e = len({ ...st, heavy: undefined })[0]; if (e === null || e >= d) err('الذيل بلا أثر'); t += `، بلا ذيل حجري ${e}`; }
  console.log(`مرحلة ${i + 1}: أفاعٍ ${st.at.length}، أقصر حل ${d}، أوضاع ${n}${t}`);
}); process.exit(bad ? 1 : 0);
