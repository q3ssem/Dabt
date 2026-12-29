// الفصل 12، غدًا: الأرض واحدة. ما يغادره أحدهما يسقط تحته وتحت الآخر معًا. يلتقيان عند الشقّ على آخر بلاطة، وفي الطريق خاتم لكل واحد.
// نصف الأرض 4×7، والنصف الآخر مرآته. الخانة رقم: ص*4+س، وس=3 ملاصقة للشقّ
export const C = 4, R = 7, HOLE = [25, 11, 24], START = { L: 0, F: 5 }, RING = { L: 26, F: 18 }, CHEST = 17, END = 15;
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, p: { L: [START.L], F: [START.F] }, log: '', chest: 1, done: 0 });
const O = { L: 'F', F: 'L' };
export const near = c => [c % C && c - 1, c % C < C - 1 && c + 1, c >= C && c - C, c < C * (R - 1) && c + C].filter((v, i) => v !== false && !(i === 0 && c % C === 0));
export const here = (s, w) => s.p[w][s.p[w].length - 1];
/** سقطت؟ كل ما غادره أحدهما، والحفر الأولى */
export const gone = (s, c, st = {}) => (st.HOLE || HOLE).includes(c) || ['L', 'F'].some(w => s.p[w].indexOf(c) >= 0 && s.p[w].indexOf(c) < s.p[w].length - 1);
export const left = (s, st = {}) => { let n = 0; for (let c = 0; c < C * R; c++) if (!gone(s, c, st)) n++; return n; };
export const rings = (s, st = {}) => ({ L: s.p.L.includes((st.RING || RING).L), F: s.p.F.includes((st.RING || RING).F) });
/** خطوة. ev: step، ring، chest (الصندوق في الطريق: يُترك فيسقط)، done. أو why */
export function step(s0, w, c, st = {}) {
  const a = here(s0, w), b = here(s0, O[w]), E = st.END ?? END, K = st.CHEST ?? CHEST, G = st.RING || RING; if (s0.done || !near(a).includes(c)) return null; if (gone(s0, c, st)) return { why: 'gone' };
  if (w === 'F' && c === K && s0.chest) return { why: 'chest' }; if (w === 'L' && c === G.F && !s0.p.F.includes(c) || w === 'F' && c === G.L && !s0.p.L.includes(c)) return { why: 'ring' }; if (c === b && c !== E) return { why: 'same' };
  const s = structuredClone(s0); s.p[w].push(c); s.log += w; if (c === E && c === b) { if (left(s, st) > 1) return { why: 'left' }; s.done = 1; return { s, ev: 'done' }; } return { s, ev: c === G[w] ? 'ring' : 'step' };
}
export function back(s0) { if (!s0.log) return null; const s = structuredClone(s0), w = s.log.slice(-1); s.log = s.log.slice(0, -1); s.p[w].pop(); return s; }
/** طريقان من هنا يغطيان ما بقي ويلتقيان: { n عدد الحلول حتى max، L، F }. طريق ليان كله، ثم يملأ فادي الباقي */
export function solve(s, st = {}, max = 1) {
  const E = st.END ?? END, G = st.RING || RING, K = st.CHEST ?? CHEST, a = here(s, 'L'), b = here(s, 'F'), got = rings(s, st), use = new Uint8Array(C * R); let room = 0, n = 0, best = null; for (let c = 0; c < C * R; c++) { use[c] = +gone(s, c, st); if (!use[c] && c !== E && c !== a && c !== b) room++; } use[a] = use[b] = 1; use[E] = 0;
  const F = (c, P, k, L) => { if (n >= max) return; if (c === E) { if (!k && (got.F || P.includes(G.F))) { n++; best ||= { L, F: [...P] }; } return; } for (const v of near(c)) { if (v === E) { if (!k) F(v, [...P, v], 0, L); continue; } if (use[v]) continue; use[v] = 1; F(v, [...P, v], k - 1, L); use[v] = 0; } };
  const L = (c, P, k) => { if (n >= max) return; if (c === E) { if (got.L || P.includes(G.L)) F(b, [], k, P); return; } for (const v of near(c)) { if (use[v] || v === K && s.chest || !got.F && v === G.F) continue; if (v !== E) use[v] = 1; L(v, [...P, v], v === E ? k : k - 1); use[v] = 0; } };
  L(a, [], room); return { n, ...best };
}
