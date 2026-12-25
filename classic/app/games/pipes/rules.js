// Water to the house: it comes in under the board and must leave it over the third column; some pieces are decoys and must stay dry.
// The rules alone: no drawing, no sound, no words.
export const D = [[-1, 0], [0, 1], [1, 0], [0, -1]], SH = [['straight', 10], ['elbow', 3], ['tee', 11], ['cross', 15]], HOME = 2;
export const rot = m => (m << 1 & 15) | m >> 3;
export const turns = (b, x) => { let k = 0; while (b !== x && k < 4) { b = rot(b); k++; } return k; };
/** the cell the water comes into, from below */
export const well = s => 42 + s.well;
/** where the water is: how far it has come and from which side; and every open end */
export function flow(s, m) { const wet = new Map, leaks = [], a0 = well(s); if (m[a0] & 4) { wet.set(a0, [0, 2]); const q = [a0]; while (q.length) { const i = q.shift(), r = i / 6 | 0, c = i % 6; for (let d = 0; d < 4; d++) if (m[i] >> d & 1) { if (i === a0 && d === 2 || i === HOME && !d) continue; const a = r + D[d][0], b = c + D[d][1], n = a * 6 + b; if (a < 0 || b < 0 || a > 7 || b > 5 || !(m[n] >> (d ^ 2) & 1)) leaks.push([i, d]); else if (!wet.has(n)) { wet.set(n, [wet.get(i)[0] + 1, d ^ 2]); q.push(n); } } } } return { wet, leaks, home: wet.has(HOME) && !!(m[HOME] & 1) }; }
export const solved = (s, m) => { const f = flow(s, m); return f.home && !f.leaks.length; };
