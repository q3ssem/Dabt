// يثبت كل مرحلة: الحل قانوني بقواعد اللعب نفسها، ولا حل أقصر منه (بحث كامل بالعرض).
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = 0; const err = (i, m) => { bad++; console.log('خطأ', i + 1, m); }, seen = new Set();
STAGES.forEach((st, i) => {
  const id = JSON.stringify([st.p, st.hole, st.seal]); if (seen.has(id)) err(i, 'مرحلة مكررة'); seen.add(id);
  let s = R.fresh(st); if (R.won(st, s)) err(i, 'محلولة من البداية'); for (const [k, m] of st.sol.entries()) { const legal = R.moves(st, s).some(x => JSON.stringify(x.m) === JSON.stringify(m)); if (!legal) return err(i, 'نقلة غير قانونية ' + k); s = R.apply(st, s, m); if (R.won(st, s) !== (k === st.sol.length - 1)) return err(i, 'الفوز في غير موضعه'); }
  if (st.sol.length !== st.par) err(i, 'طول الحل'); const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; let d = null; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) { d = e; break; } for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } }
  if (d !== st.par) err(i, 'أقصر حل ' + d); if (R.path(st, s0)?.length !== st.par) err(i, 'بحث التلميح لا يطابق البحث الكامل'); { let n = 0; for (const a of q) if (++n % 997 === 0 && !R.path(st, a)) err(i, 'وضع بلا مخرج'); } console.log(`مرحلة ${i + 1}: أقصر حل ${d}، أوضاع ${D.size}`);
}); if (STAGES.length !== 3) { bad++; console.log('عدد المراحل', STAGES.length); } process.exit(bad ? 1 : 0);
