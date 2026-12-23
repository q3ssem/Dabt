// يثبت كل مرحلة ببحث كامل من الهدف إلى الخلف على كل الأوضاع، بطريقة مستقلة عن path في rules.mjs.
import { STAGES } from './stages.mjs'; import * as R from './rules.mjs';
let bad = 0; const err = (i, m) => { bad++; console.log('خطأ', i + 1, m); };
STAGES.forEach((st, i) => {
  let s = R.fresh(st); st.sol.forEach((m, k) => { s = s && R.apply(st, s, m); if (!s || R.won(st, s) !== (k === st.sol.length - 1)) err(i, 'الحل'); }); if (st.sol.length !== st.par) err(i, 'الطول'); if (st.at.slice().sort().join() !== st.goal.slice().sort().join()) err(i, 'الأختام');
  const n = Math.max(...st.goal), Z = 12 ** n, D = new Uint8Array(Z).fill(255), pack = a => { let k = 0; for (let v = 1; v <= n; v++) k = k * 12 + a.indexOf(v); return k; }, back = []; for (const r of [0, 1, 2]) for (const d of [1, -1]) { if (d < 0 && st.rust?.includes(r)) continue; const m = new Uint8Array(12).map((_, q) => q); R.RING[r].forEach((p, q) => { m[R.RING[r][(q + d + 6) % 6]] = p; }); m.r = r; back.push(m); } const L = st.lock, W = L ? 12 ** (n - L[1]) : 0; if (L && (R.RING[L[0]].includes(L[2]) || st.goal[L[2]])) err(i, 'موضع القفل');
  let f = [pack(st.goal)], e = 0, seen = 1; D[f[0]] = 0; const want = pack(st.at); while (f.length && D[want] === 255) { const nx = []; e++; for (const k of f) for (const m of back) { if (L && m.r === L[0] && Math.floor(k / W) % 12 !== L[2]) continue; let o = 0, w = 1, c = k; for (let v = 0; v < n; v++) { const p = c % 12; o += m[p] * w; w *= 12; c = (c - p) / 12; } if (D[o] === 255) { D[o] = e; nx.push(o); seen++; } } f = nx; }
  if (D[want] !== st.par) err(i, 'أقصر حل ' + D[want]); console.log(`مرحلة ${i + 1}: أختام ${n}، أقصر حل ${D[want]}، أوضاع ${seen}`);
}); if (STAGES.length !== 15) bad++; process.exit(bad ? 1 : 0);
