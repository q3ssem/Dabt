// يثبت كل مرحلة بطريقة مستقلة عن المولّد: طبقات من التركيبات المتصلة بالمقبض، ترسًا ترسًا، حتى أول فوز.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = 0; STAGES.forEach((st, i) => {
  const err = m => { bad++; console.log('خطأ', i + 1, m); }; let s = R.fresh(st); for (const m of st.sol) { s = R.apply(st, s, m); if (!s) return err('حركة غير قانونية ' + m); } if (!R.won(st, s)) err('الحل لا يفوز'); if (st.sol.length !== st.par) err('العدد');
  let F = new Map([[R.fresh(st).join(), R.fresh(st)]]), lvl = 0, total = 0, wins = []; while (F.size && !wins.length) { total += F.size; const N = new Map; for (const a of F.values()) { const { driven } = R.run(st, a), L = R.left(st, a); st.pegs.forEach(([x, y], p) => { for (let k = 0; k < 3; k++) { if (L[k] < 1 || !driven.some(g => R.mesh(g, { x, y, r: R.R[k] })) || !R.fits(st, a, p, k)) continue; const z = a.slice(); z[p] = k; const q = z.join(); if (N.has(q)) continue; const r = R.run(st, z); if (r.jam || st.want.some((d, j) => r.g[j + 1].dir === -d)) continue; N.set(q, z); if (st.want.every((d, j) => r.g[j + 1].dir === d)) wins.push(z); } }); } F = N; lvl++; }
  if (lvl !== st.par) err('أقصر حل ' + lvl); if (wins.length !== 1) err('عدد الحلول ' + wins.length); const ks = st.stock.reduce((a, b) => a + b) - st.par;
  console.log(`مرحلة ${i + 1}: أقفال ${st.want.length}، مثبّتة ${st.bolt.length}، محاور ${st.pegs.length}، أقل عدد ${lvl}، زائد ${ks}، تركيبات مفحوصة ${total}`);
}); process.exit(bad ? 1 : 0);
