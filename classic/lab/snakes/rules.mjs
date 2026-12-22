// الأفاعي النحاسية: القواعد. s = قائمة سلاسل، وكل سلسلة خاناتها من الرأس إلى الذيل. النقلة سحبة واحدة لطرف واحد مهما طالت.
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const step = (st, p, d) => { const x = p % st.w + DX[d], y = (p / st.w | 0) + DY[d]; return x < 0 || y < 0 || x >= st.w || y >= st.h ? -1 : y * st.w + x; };
export const fresh = st => st.at.map(a => a.slice());
export const free = (st, s, p) => p >= 0 && !st.walls.includes(p) && !s.some(a => a.includes(p));
export const pull = (a, end, p) => end ? [...a.slice(1), p] : [p, ...a.slice(0, -1)];
export const sit = (st, s, i) => st.goal[i].every(p => s[i].includes(p));
export const won = (st, s) => s.every((_, i) => sit(st, s, i));
export const key = s => s.map(a => a.map(p => String.fromCharCode(48 + p)).join('')).join('|');
/** كل ما تبلغه سحبة واحدة من طرف واحد: m = [السلسلة, الطرف, الخانات بالترتيب] */
export function drags(st, s, i, end) { const o = [], seen = new Set([s[i].join()]), q = [[s[i], []]]; for (const [a, path] of q) for (let d = 0; d < 4; d++) { const p = step(st, end ? a[a.length - 1] : a[0], d); if (p < 0 || st.walls.includes(p) || a.includes(p) || s.some((b, j) => j !== i && b.includes(p))) continue; const b = pull(a, end, p), k = b.join(); if (seen.has(k)) continue; seen.add(k); const w = [...path, p], z = s.slice(); z[i] = b; q.push([b, w]); o.push({ m: [i, end, w], s: z }); } return o; }
export const moves = (st, s) => s.flatMap((_, i) => [...drags(st, s, i, 0), ...drags(st, s, i, 1)]);
export const apply = (st, s, [i, end, path]) => { let z = s; for (const p of path) { if (!free(st, z, p)) return null; z = z.slice(); z[i] = pull(z[i], end, p); } return z; };
