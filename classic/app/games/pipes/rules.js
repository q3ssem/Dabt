// Water to the houses: one hidden water route; some pieces are decoys and must stay dry.
// The rules alone: no drawing, no sound, no words.
export const D = [[-1, 0], [0, 1], [1, 0], [0, -1]], SH = [['straight', 10], ['elbow', 3], ['tee', 11], ['cross', 15]];
export const rot = m => (m << 1 & 15) | m >> 3;
export const turns = (b, x) => { let k = 0; while (b !== x && k < 4) { b = rot(b); k++; } return k; };
export function flow(m) { const wet = new Map, leaks = []; if (m[2] & 1) { wet.set(2, [0, 0]); const q = [2]; while (q.length) { const i = q.shift(), r = i / 6 | 0, c = i % 6; for (let d = 0; d < 4; d++) if (m[i] >> d & 1) { if (i === 2 && !d) continue; const a = r + D[d][0], b = c + D[d][1], n = a * 6 + b; if (a < 0 || b < 0 || a > 8 || b > 5 || !(m[n] >> (d ^ 2) & 1)) leaks.push([i, d]); else if (!wet.has(n)) { wet.set(n, [wet.get(i)[0] + 1, d ^ 2]); q.push(n); } } } } return { wet, leaks }; }
export const solved = (s, m) => { const f = flow(m); return !f.leaks.length && s.houses.every(h => f.wet.has(h)); };
