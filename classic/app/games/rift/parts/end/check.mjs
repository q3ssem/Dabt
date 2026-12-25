// يثبت مشاهد الخاتمة بقواعد اللعب نفسها: الحل المكتوب قانوني ويفوز في آخره، ولا أقصر منه ببحث كامل.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs'; let bad = 0; const err = (i, m) => { bad++; console.log('خطأ', i + 1, m); };
STAGES.forEach((st, i) => {
  let s = R.fresh(st); for (const [k, m] of st.sol.entries()) { if (!R.moves(st, s).some(x => x.m.join() === m.join())) return err(i, 'نقلة غير قانونية ' + k); s = R.apply(st, s, m); if (R.won(st, s) !== (k === st.sol.length - 1)) return err(i, 'الفوز في غير موضعه ' + k); }
  if ((R.count(st, s) ?? st.sol.length) !== st.par) err(i, 'طول الحل'); let d, n;
  if (st.kind === 'pair') { const q = R.pushes(st, R.fresh(st), 5e6); d = q.path?.length; n = q.n; } else if (st.kind === 'tape') { const q = R.shortest(st, 40, 3e8); d = q.len - 1; n = q.nodes; }
  else { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (let j = 0; j < q.length; j++) { const e = D.get(R.key(q[j])); if (R.won(st, q[j])) { d = e; break; } for (const x of R.moves(st, q[j])) { const k = R.key(x.s); if (!D.has(k)) { D.set(k, e + 1); q.push(x.s); } } } n = D.size; }
  if (d !== st.par) err(i, 'أقصر حل ' + d); console.log(`${19 + (i >> 1)}.${i % 2 + 1} ${st.kind}: أقصر حل ${d}، أوضاع ${n}`);
}); console.log(bad ? 'أخطاء ' + bad : 'كل مشاهد الخاتمة مثبتة'); process.exit(bad ? 1 : 0);
