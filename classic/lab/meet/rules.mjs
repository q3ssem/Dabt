// موعد عند الشق: القواعد. عالمان لهما الخانات نفسها 7×5. s = { w: [خانة ليان، خانة يوسف], b: [خانات الصناديق], k: الذكريات المأخوذة }
// السحبة تحرك الاثنين معًا. الصندوق شيء واحد في العالمين: يدفعه أي منهما فيتحرك فيهما، ولا يتحرك إلا إن كانت وجهته فارغة في الاثنين.
// المرحلة: walls جدران كل عالم، mirror انعكاس عالم يوسف (1 يمين ويسار، 2 فوق وتحت)، at و box البداية، mem ذكرى كل واحد في عالمه، rift خانة اللقاء. النقلة [الاتجاه، الخطوات]
export const W = 7, H = 5, A = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const face = (st, r, d) => !r ? d : d % 2 ? (st.mirror & 1 ? 4 - d : d) : st.mirror & 2 ? 2 - d : d;
export const to = (c, d) => { const x = c % W + DX[d], y = (c / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
export const fresh = st => ({ w: st.at.slice(), b: st.box.slice(), k: 0 });
/** خطوة واحدة. من يصده شيء يبقى مكانه ويتحرك الآخر */
export function step(st, s, d) {
  const t = [0, 1].map(r => to(s.w[r], face(st, r, d))), ok = [0, 1].map(r => t[r] >= 0 && !st.walls[r].includes(t[r])), bx = [-1, -1], go = [-1, -1];
  for (const r of [0, 1]) if (ok[r] && (bx[r] = s.b.indexOf(t[r])) >= 0) { const c = to(t[r], face(st, r, d)); if (c < 0 || st.walls[0].includes(c) || st.walls[1].includes(c) || s.b.includes(c) || s.w.includes(c) || c === st.rift || st.mem.includes(c)) ok[r] = false; else go[r] = c; }
  if (ok[0] && ok[1] && bx[0] >= 0 && bx[1] >= 0 && (bx[0] === bx[1]) !== (go[0] === go[1])) ok[0] = ok[1] = false; // دفعان متعارضان
  for (const r of [0, 1]) if (ok[r] && bx[r] >= 0 && ok[1 - r] && t[1 - r] === go[r]) ok[1 - r] = false;
  const w = s.w.slice(), b = s.b.slice(); let k = s.k; for (const r of [0, 1]) if (ok[r]) { w[r] = t[r]; if (bx[r] >= 0) b[bx[r]] = go[r]; if (t[r] === st.mem[r]) k |= 1 << r; } return { w, b, k };
}
export const same = (a, b) => a.w[0] === b.w[0] && a.w[1] === b.w[1];
export const apply = (st, s, [d, n]) => { for (; n--;) s = step(st, s, d); return s; };
export const moves = (st, s) => [0, 1, 2, 3].flatMap(d => { const o = []; let a = s; for (let n = 1; n < 8; n++) { const b = step(st, a, d); if (same(a, b)) break; o.push({ m: [d, n], s: b }); a = b; } return o; });
export const won = (st, s) => s.k === 3 && s.w[0] === st.rift && s.w[1] === st.rift;
export const key = s => s.w.join() + '|' + s.b.slice().sort((a, b) => a - b).join() + '|' + s.k;
