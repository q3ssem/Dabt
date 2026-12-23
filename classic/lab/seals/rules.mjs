// باب الأختام: القواعد. 12 موضعًا على ثلاث حلقات متقاطعة، كل حلقة ستة مواضع مع الساعة. s[موضع] = رقم الختم أو 0 لقرص أملس.
// المرحلة: at البداية، goal مكان كل ختم، rust حلقات صدئة لا تدور إلا مع الساعة. lock [حلقة مقيدة, ختم, موضع]: لا تدور إلا وذلك الختم على ذلك الموضع. النقلة m = [الحلقة, 1 مع الساعة أو -1]، وهي سدس دورة.
const h = Math.sqrt(3) / 2; export const CEN = [[-.5, h / 3 * 2 * .5], [.5, h / 3 * 2 * .5], [0, -h / 3 * 2]].map(([x, y]) => [x, y]);
export const POS = [], RING = CEN.map(([cx, cy]) => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3, x = cx + Math.cos(a), y = cy + Math.sin(a); let k = POS.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < .01); if (k < 0) k = POS.push([x, y]) - 1; return k; }));
export const fresh = st => st.at.slice();
export const free = (st, s, r) => !st.lock || st.lock[0] !== r || s[st.lock[2]] === st.lock[1];
export const apply = (st, s, [r, d]) => { if (d < 0 && st.rust?.includes(r) || !free(st, s, r)) return null; const o = s.slice(), a = RING[r]; for (let i = 0; i < 6; i++) o[a[(i + d + 6) % 6]] = s[a[i]]; return o; };
export const moves = (st, s) => [0, 1, 2].flatMap(r => [1, -1].map(d => ({ m: [r, d], s: apply(st, s, [r, d]) }))).filter(x => x.s);
export const won = (st, s) => st.goal.every((g, i) => !g || s[i] === g);
export const key = s => s.join('');
/** أقصر طريق من وضع ما إلى الهدف: بحث من الجهتين. يعيد قائمة نقلات أو null */
export function path(st, s, cap = 300000) {
  const n = Math.max(...st.goal), pack = a => { let k = 0; for (let v = 1; v <= n; v++) k = k * 12 + a.indexOf(v); return k; }, mv = [0, 1, 2].flatMap(r => [1, -1].map(d => { const m = Array.from({ length: 12 }, (_, i) => i); RING[r].forEach((p, i) => { m[p] = RING[r][(i + d + 6) % 6]; }); return { r, d, m }; })).filter(x => x.d > 0 || !st.rust?.includes(x.r));
  const go = (k, m) => { let o = 0, w = 1; for (let i = 0; i < n; i++) { o += m[k % 12] * w; k = Math.floor(k / 12); w *= 12; } return o; }, inv = mv.map(x => { const m = []; x.m.forEach((b, a) => { m[b] = a; }); return m; });
  const A = pack(s), Z = pack(st.goal); if (A === Z) return []; const F = new Map([[A, null]]), B = new Map([[Z, null]]); let f = [A], b = [Z];
  const L = st.lock, w = L ? 12 ** (n - L[1]) : 0, shut = (k, i) => L && mv[i].r === L[0] && Math.floor(k / w) % 12 !== L[2]; // القفل خارج حلقته، فحكمه واحد قبل الدورة وبعدها
  while (f.length && b.length && F.size + B.size < cap) { const fw = f.length <= b.length, from = fw ? F : B, other = fw ? B : F, next = []; let meet = -1; for (const k of fw ? f : b) { for (let i = 0; i < mv.length; i++) { if (shut(k, i)) continue; const q = go(k, fw ? mv[i].m : inv[i]); if (from.has(q)) continue; from.set(q, [k, i]); next.push(q); if (other.has(q)) { meet = q; break; } } if (meet >= 0) break; }
    if (meet >= 0) { const o = []; for (let k = meet; F.get(k); k = F.get(k)[0]) o.unshift(F.get(k)[1]); for (let k = meet; B.get(k); k = B.get(k)[0]) o.push(B.get(k)[1]); return o.map(i => [mv[i].r, mv[i].d]); } if (fw) f = next; else b = next; } return null;
}
export const hint = (st, s) => path(st, s)?.[0] ?? null;
