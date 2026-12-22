// الأفاعي النحاسية: القواعد. s = قائمة سلاسل، وكل سلسلة خاناتها من الرأس إلى الذيل. النقلة سحبة واحدة لطرف واحد مهما طالت.
// المرحلة: w و h، walls أعمدة، at البداية، goal النقوش، hole زوج جحور متصلين أو غائب، heavy أرقام أفاعٍ ذيلها حجر تُسحب من الرأس فقط.
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const step = (st, p, d) => { const x = p % st.w + DX[d], y = (p / st.w | 0) + DY[d]; return x < 0 || y < 0 || x >= st.w || y >= st.h ? -1 : y * st.w + x; };
export const fresh = st => st.at.map(a => a.slice());
export const free = (st, s, p) => p >= 0 && !st.walls.includes(p) && !s.some(a => a.includes(p));
export const pull = (a, end, p) => end ? [...a.slice(1), p] : [p, ...a.slice(0, -1)];
export const ends = (st, i) => st.heavy?.includes(i) ? [0] : [0, 1];
/** الخانات التي يدخلها الطرف إن خطا إلى p: واحدة، أو اثنتان إن كانت p جحرًا. null إن كان الطريق مسدودًا */
export const enter = (st, s, p) => { if (!free(st, s, p)) return null; const k = st.hole ? st.hole.indexOf(p) : -1; if (k < 0) return [p]; const q = st.hole[1 - k]; return free(st, s, q) ? [p, q] : null; };
export const sit = (st, s, i) => st.goal[i].every(p => s[i].includes(p));
export const won = (st, s) => s.every((_, i) => sit(st, s, i));
export const key = s => s.map(a => a.map(p => String.fromCharCode(48 + p)).join('')).join('|');
/** كل ما تبلغه سحبة واحدة من طرف واحد: m = [السلسلة, الطرف, الخانات بالترتيب] */
export function drags(st, s, i, end) {
  const o = [], seen = new Set([s[i].join()]), q = [[s, []]];
  for (const [z, path] of q) for (let d = 0; d < 4; d++) { const a = z[i], e = enter(st, z, step(st, end ? a[a.length - 1] : a[0], d)); if (!e) continue; const n = z.slice(); for (const p of e) n[i] = pull(n[i], end, p); const k = n[i].join(); if (seen.has(k)) continue; seen.add(k); const w = [...path, ...e]; q.push([n, w]); o.push({ m: [i, end, w], s: n }); }
  return o;
}
export const moves = (st, s) => s.flatMap((_, i) => ends(st, i).flatMap(e => drags(st, s, i, e)));
export const apply = (st, s, [i, end, path]) => { let z = s; for (const p of path) { if (!free(st, z, p)) return null; z = z.slice(); z[i] = pull(z[i], end, p); } return z; };
