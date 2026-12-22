// يعيد إثبات كل مرحلة ببحث كامل، ويتأكد أن الحل المحفوظ قانوني وفائز.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = 0; STAGES.forEach((st, i) => {
  let s = R.fresh(st), opts = 0, forced = 0; if (R.won(st, s)) bad++; for (const m of st.sol) { if (R.moves) { const n = R.moves(st, s).length; opts += n; if (n <= 1) forced++; } s = s && R.apply(st, s, m); if (!s) { bad++; console.log('حركة غير قانونية', i + 1, m); return; } }
  let best; if (R.solutions) { const all = R.solutions(st, 50); best = all ? Math.min(...all.map(x => x.filter(k => k >= 0).length)) : null; console.log(`مرحلة ${i + 1}: أقل عدد ${best}، حلول مختلفة ${all?.length}، محاور ${st.pegs.length}`); }
  else { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const d = D.get(R.key(a)); if (R.won(st, a)) { best = d; break; } for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, d + 1); q.push(n.s); } } } console.log(`مرحلة ${i + 1}: أقصر حل ${best}، أوضاع مفحوصة ${D.size}، إجبارية ${forced}، متوسط الخيارات ${(opts / st.par).toFixed(1)}`); }
  if (best !== st.par || st.sol.length !== st.par || !R.won(st, s)) { bad++; console.log('فشل', i + 1); }
}); process.exit(bad ? 1 : 0);
