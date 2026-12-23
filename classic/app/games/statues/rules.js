// The hall of statues. Push the statues and swing the lamp until every shadow lies on its engraving.
// The rules alone: no drawing, no sound, no words.
export const W = 6, H = 10, N = W * H, LONG = [1, 2, 1, 1], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** a move as a number: 1000 + the lamp's wall, or statue × 64 + direction × 16 + cells */
export const LAMP = 1000, PUSH = (i, d, n) => i * 64 + d * 16 + n, read = m => m >= LAMP ? { lamp: m - LAMP } : { i: m >> 6, d: m >> 4 & 3, n: m & 15 };
export const step = (p, d) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
const masks = new WeakMap(), solid = (st, p) => { let m = masks.get(st.walls); if (!m) { m = new Uint8Array(N); for (const w of st.walls) m[w] = 1; masks.set(st.walls, m); } return m[p] === 1; };
/** the cells of a shadow, and whether its tip arrives or is cut by a wall or a statue */
export function shadow(st, at, i, lamp) { const c = []; let p = at[i]; for (let k = 0; k < LONG[i]; k++) { p = step(p, (lamp + 2) % 4); if (p < 0 || solid(st, p) || at.includes(p)) return { cells: c, tip: -1 }; c.push(p); } return { cells: c, tip: p }; }
export const gateOpen = (st, at, lamp) => st.gate < 0 || at.includes(st.gate) || at.includes(st.eye) || at.some((_, i) => shadow(st, at, i, lamp).cells.includes(st.eye));
export const free = (st, at, lamp, p) => p >= 0 && !solid(st, p) && !at.includes(p) && (p !== st.gate || gateOpen(st, at, lamp));
/** how many cells a statue can be pushed. The one who pushes needs room behind it */
export function reach(st, at, lamp, i, d) { if (!free(st, at, lamp, step(at[i], (d + 2) % 4))) return { n: 0, why: 'behind' }; const z = at.slice(); let n = 0; for (;;) { const e = step(z[i], d); if (!free(st, z, lamp, e)) return { n, why: 'ahead' }; z[i] = e; n++; } }
export const hits = (st, at, lamp) => st.goal.map((g, i) => shadow(st, at, i, lamp).tip === g);
export const won = (st, at, lamp) => hits(st, at, lamp).every(Boolean);
export function moves(st, at, lamp) { const o = []; for (let g = 0; g < 4; g++) if (g !== lamp) o.push({ at, lamp: g, m: LAMP + g }); for (let i = 0; i < at.length; i++) for (let d = 0; d < 4; d++) { const r = reach(st, at, lamp, i, d); let p = at[i]; for (let n = 1; n <= r.n; n++) { p = step(p, d); const z = at.slice(); z[i] = p; o.push({ at: z, lamp, m: PUSH(i, d, n) }); } } return o; }
/** every state that leads here in one move, with that move */
function backs(st, at, lamp) { const o = []; for (let g = 0; g < 4; g++) if (g !== lamp) o.push({ at, lamp: g, m: LAMP + lamp }); for (let i = 0; i < at.length; i++) for (let d = 0; d < 4; d++) { let p = at[i]; for (let n = 1; ; n++) { p = step(p, (d + 2) % 4); if (p < 0 || solid(st, p) || at.includes(p)) break; const z = at.slice(); z[i] = p; if (reach(st, z, lamp, i, d).n >= n) o.push({ at: z, lamp, m: PUSH(i, d, n) }); } } return o; }
/**
 * The shortest way, searched from both ends until they meet: from here, and from the winning states (four at most, one for each wall).
 * next() is called a little at a time so that the screen never stops. The last value is the list of moves, or null.
 */
export function* search(st, at, lamp) {
  if (won(st, at, lamp)) return []; const key = s => s.at.reduce((a, p) => a * N + p, 0) * 4 + s.lamp, s0 = { at, lamp }, A = new Map([[key(s0), null]]), B = new Map(); let fa = [s0], fb = [], work = 0;
  for (let l = 0; l < 4; l++) { const z = st.goal.map((g, i) => { let p = g; for (let k = 0; k < LONG[i] && p >= 0; k++) p = step(p, l); return p; }); if (z.every((p, i) => p >= 0 && !solid(st, p) && z.indexOf(p) === i) && won(st, z, l)) { const s = { at: z, lamp: l }; B.set(key(s), null); fb.push(s); } }
  const path = k => { const o = []; for (let x = k, e; (e = A.get(x)); x = e.k) o.unshift(e.m); for (let x = k, e; (e = B.get(x)); x = e.k) o.push(e.m); return o; };
  while (fa.length && fb.length) { const fwd = fa.length <= fb.length, F = fwd ? fa : fb, mine = fwd ? A : B, other = fwd ? B : A, next = []; let met = null;
    for (const s of F) { const k = key(s); for (const n of (fwd ? moves : backs)(st, s.at, s.lamp)) { const q = key(n); if (mine.has(q)) continue; mine.set(q, { k, m: n.m }); if (met === null && other.has(q)) met = q; next.push({ at: n.at, lamp: n.lamp }); } if (!(++work % 60)) yield work; }
    if (met !== null) return path(met); if (fwd) fa = next; else fb = next; }
  return null;
}
export function route(st, at, lamp) { const g = search(st, at, lamp); for (;;) { const r = g.next(); if (r.done) return r.value; } }
