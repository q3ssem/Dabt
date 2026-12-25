// The two rooms. The rules alone: no drawing, no sound, no words.
// a place = room * 35 + cell. s = [the first's place, the second's]. A move is one pull one way, however long: m = [way, steps]
// door: may be entered only while a piece stands on plate in the other room as the step begins; both are whole places, or absent.
// a stage: walls of each room; mirror of the lower room: 1 left and right, 2 up and down, 3 both; rift: the cell of the rift, or none; goal: the place of each piece.
export const W = 7, H = 5, A = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const face = (st, p, d) => p < A ? d : d % 2 ? (st.mirror & 1 ? 4 - d : d) : st.mirror & 2 ? 2 - d : d;
export const open = (st, s) => st.door === undefined || s.includes(st.plate);
const next = (st, p, d, ok) => { const r = p / A | 0, c = p % A, k = face(st, p, d), x = c % W + DX[k], y = (c / W | 0) + DY[k], q = y * W + x; return x < 0 || y < 0 || x >= W || y >= H || st.walls[r].includes(q) || !ok && r * A + q === st.door ? p : r * A + q; };
export const fresh = st => st.at.slice();
/** one step: both together; who is stopped by a wall or the other stays. Who enters the rift comes out at the same cell of the other room */
export function step(st, s, d) {
  const ok = open(st, s), t = s.map(p => next(st, p, d, ok)); for (let k = 0; k < 2; k++) for (const i of [0, 1]) if (t[i] === t[1 - i] || t[i] === s[1 - i] && t[1 - i] === s[1 - i]) t[i] = s[i];
  const o = t.slice(); if (st.rift !== undefined) { const go = [0, 1].map(i => t[i] !== s[i] && t[i] % A === st.rift); for (const i of [0, 1]) if (go[i] && (go[1 - i] || t[1 - i] !== (t[i] + A) % (2 * A))) o[i] = (t[i] + A) % (2 * A); } return o;
}
export const same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const apply = (st, s, [d, n]) => { for (; n--;) s = step(st, s, d); return s; };
export const moves = (st, s) => [0, 1, 2, 3].flatMap(d => { const o = []; let a = s; for (let n = 1; n < 8; n++) { const b = step(st, a, d); if (same(a, b)) break; o.push({ m: [d, n], s: b }); a = b; } return o; });
export const won = (st, s) => same(s, st.goal);
export const key = s => s.join();
