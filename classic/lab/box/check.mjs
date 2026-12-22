// يثبت كل مرحلة ببحث كامل بقواعد اللعب نفسها، ويثبت أن الأثقال والقارورة والبوابة تغيّر الحل فعلًا.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = 0; const len = st => { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; let d = null; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) { d = e; break; } for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return [d, D.size]; };
STAGES.forEach((st, i) => {
  const err = m => { bad++; console.log('خطأ', i + 1, m); }; const c = [...st.walls, st.lock, ...(st.gate === undefined ? [] : [st.gate, st.plate])]; if (new Set(c).size !== c.length) err('تداخل');
  const body = st.at.flatMap((p, k) => R.cells(st, k, p)); if (new Set(body).size !== body.length || body.some(p => st.walls.includes(p))) err('قطع متداخلة'); if (R.fall(st, st.at, 0, R.opened(st, st.at)).dist.some(Boolean)) err('البداية غير مستقرة');
  let s = R.fresh(st), run = 0, most = 0, last = 0; for (const m of st.sol) { run = m === last ? run + 1 : 1; last = m; most = Math.max(most, run); s = R.apply(st, s, m); if (!s) return err('نقلة تكسر القارورة'); } if (!R.won(st, s) || st.sol.length !== st.par) err('الحل'); if (most > 4) err('دوران متكرر');
  const [d, n] = len(st); if (d !== st.par) err('أقصر حل ' + d); const { glass, gate, plate, ...bare } = st, solo = { ...bare, pieces: [[1, 1]], at: [st.at[0]] }; solo.at = R.fall(solo, solo.at, 0).at; const alone = len(solo)[0]; if (alone !== null) err('المفتاح يصل وحده');
  let t = ''; if (glass !== undefined) { const e = len({ ...st, glass: undefined })[0]; if (e === null || e > st.par - 2) err('القارورة بلا أثر'); t += `، بلا قارورة ${e}`; } if (gate !== undefined) { const o = len({ ...st, gate: undefined, plate: undefined })[0], w = len({ ...st, gate: undefined, plate: undefined, walls: [...st.walls, gate] })[0]; if (o === d || w !== null && w <= d) err('البوابة بلا أثر'); t += `، بوابة مفتوحة دائمًا ${o ?? 'لا حل'}، مغلقة دائمًا ${w ?? 'لا حل'}`; }
  console.log(`مرحلة ${i + 1}: أقصر حل ${d}، قطع ${st.pieces.length}، أوضاع ${n}${t}`);
}); process.exit(bad ? 1 : 0);
