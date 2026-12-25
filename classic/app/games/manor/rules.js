// The moving mansion. The rules alone: no drawing, no sound, no words.
// s = { r: the room in each place, −1 a gap; d: the detective's room; k: he has the key }
// a stage: w, h; doors of each room (1 up, 2 right, 4 down, 8 left); bolt: rooms that do not move; exit: the place over the cellar; key: the room of the key, or none.
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const side = (st, p, d) => { const x = p % st.w + DX[d], y = (p / st.w | 0) + DY[d]; return x < 0 || y < 0 || x >= st.w || y >= st.h ? -1 : y * st.w + x; };
export const fresh = st => ({ r: st.at.slice(), d: st.who, k: st.key === undefined || st.key === st.who });
export const slot = (s, room) => s.r.indexOf(room);
/** the rooms he can walk to, each with the one before it */
export function reach(st, s, from = s.d) { const o = new Map([[from, null]]); for (const a of o.keys()) { const p = slot(s, a); for (let d = 0; d < 4; d++) { const q = side(st, p, d), b = q < 0 ? -1 : s.r[q]; if (b >= 0 && !o.has(b) && st.doors[a] >> d & 1 && st.doors[b] >> (d + 2) % 4 & 1) o.set(b, a); } } return o; }
export const path = (st, s, a, b) => { const o = reach(st, s, a), p = [b]; while (o.get(p[0]) !== null) p.unshift(o.get(p[0])); return p; };
/** [0, room, way] a room slides; [1, room] he walks, and may come back to his own room with the key. If the key's room can be reached on the walk he takes it */
export function apply(st, s, [kind, a, d]) {
  if (kind) { const o = reach(st, s); return o.has(a) && (a !== s.d || !s.k && o.has(st.key)) ? { r: s.r, d: a, k: s.k || o.has(st.key) } : null; }
  const p = slot(s, a), q = side(st, p, d); if (q < 0 || s.r[q] !== -1 || st.bolt?.includes(a)) return null; const r = s.r.slice(); r[q] = a; r[p] = -1; return { r, d: s.d, k: s.k };
}
export const moves = (st, s) => { const o = []; s.r.forEach((a, p) => { if (a !== -1) return; for (let d = 0; d < 4; d++) { const q = side(st, p, d); if (q < 0 || s.r[q] < 0) continue; const m = [0, s.r[q], (d + 2) % 4], n = apply(st, s, m); if (n) o.push({ m, s: n }); } }); const near = reach(st, s); for (const b of near.keys()) if (b !== s.d || !s.k && near.has(st.key)) { const m = [1, b]; o.push({ m, s: apply(st, s, m) }); } return o; };
export const won = (st, s) => s.k && s.r[st.exit] === s.d && !!(st.doors[s.d] & 4);
export const key = s => s.r.join() + '|' + s.d + (s.k ? 'k' : '');
