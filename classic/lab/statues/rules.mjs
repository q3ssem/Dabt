// قواعد قاعة التماثيل: بلا رسم ولا صوت.
export const W = 6, H = 8, N = W * H, LONG = [1, 2, 1], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const step = (p, d) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
/** خانات الظل، وهل وصل الطرف أم انقطع بجدار أو تمثال */
export function shadow(st, at, i, lamp) { const c = []; let p = at[i]; for (let k = 0; k < LONG[i]; k++) { p = step(p, (lamp + 2) % 4); if (p < 0 || st.walls.includes(p) || at.includes(p)) return { cells: c, tip: -1 }; c.push(p); } return { cells: c, tip: p }; }
export const gateOpen = (st, at, lamp) => st.gate < 0 || at.includes(st.gate) || at.includes(st.eye) || at.some((_, i) => shadow(st, at, i, lamp).cells.includes(st.eye));
export const free = (st, at, lamp, p) => p >= 0 && !st.walls.includes(p) && !at.includes(p) && (p !== st.gate || gateOpen(st, at, lamp));
/** عدد الخانات التي يقبل التمثال دفعها. الدافع يحتاج مكانًا خلف التمثال */
export function reach(st, at, lamp, i, d) { if (!free(st, at, lamp, step(at[i], (d + 2) % 4))) return { n: 0, why: 'behind' }; const z = at.slice(); let n = 0; for (;;) { const e = step(z[i], d); if (!free(st, z, lamp, e)) return { n, why: 'ahead' }; z[i] = e; n++; } }
export const hits = (st, at, lamp) => st.goal.map((g, i) => shadow(st, at, i, lamp).tip === g);
export const won = (st, at, lamp) => hits(st, at, lamp).every(Boolean);
export function moves(st, at, lamp) { const o = []; for (let g = 0; g < 4; g++) if (g !== lamp) o.push({ at, lamp: g, m: 100 + g }); for (let i = 0; i < 3; i++) for (let d = 0; d < 4; d++) { const r = reach(st, at, lamp, i, d); let p = at[i]; for (let n = 1; n <= r.n; n++) { p = step(p, d); const z = at.slice(); z[i] = p; o.push({ at: z, lamp, m: i * 32 + d * 8 + n }); } } return o; }
export function route(st, at, lamp) {
  const key = s => (((s.at[0] * N) + s.at[1]) * N + s.at[2]) * 4 + s.lamp, s0 = { at, lamp }, from = new Map([[key(s0), null]]), q = [s0];
  for (const s of q) { if (won(st, s.at, s.lamp)) { const o = []; let k = s; while (k !== s0) { o.unshift(k.m); k = from.get(key(k)); } return o; } for (const n of moves(st, s.at, s.lamp)) { const k = key(n); if (!from.has(k)) { from.set(k, s); q.push(n); } } }
  return null;
}
