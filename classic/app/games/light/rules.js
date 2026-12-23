// Beams of light. Two-sided mirrors turn until every crystal gets exactly its colour.
// The rules alone: no drawing, no sound, no words.
export const W = 7, H = 9, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const SLASH = [1, 0, 3, 2], BACK = [3, 2, 1, 0];
export function trace(st, on) {
  const kind = new Map(); st.walls.forEach(p => kind.set(p, 'x')); st.src.forEach(s => kind.set(s[0], 'x')); st.mir.forEach((m, i) => kind.set(m[0], i));
  const hit = new Uint8Array(W * H), seg = new Uint8Array(W * H * 4);
  for (const [c, d0, col] of st.src) {
    const todo = [[c, d0]];
    while (todo.length) {
      let [p, d] = todo.pop();
      for (;;) {
        if (seg[p * 4 + d] & col) break; seg[p * 4 + d] |= col;
        const x = p % W + DX[d], y = (p / W | 0) + DY[d]; if (x < 0 || y < 0 || x >= W || y >= H) break;
        p = y * W + x; hit[p] |= col; const k = kind.get(p); if (k === 'x') break;
        if (k !== undefined) { const r = (on[k] ? BACK : SLASH)[d]; if (st.mir[k][1]) todo.push([p, d]); d = r; }
      }
    }
  }
  return { hit, seg, won: st.lamps.every(([p, c]) => hit[p] === c) };
}
// how many cells each lit segment lies from its lamp, so new light can travel
export function reach(st, on) {
  const kind = new Map(); st.walls.forEach(p => kind.set(p, 'x')); st.src.forEach(s => kind.set(s[0], 'x')); st.mir.forEach((m, i) => kind.set(m[0], i)); const far = new Uint16Array(W * H * 4).fill(999);
  for (const [c, d0] of st.src) { const todo = [[c, d0, 0]]; while (todo.length) { let [p, d, n] = todo.shift(); for (;;) { const e = p * 4 + d; if (far[e] <= n) break; far[e] = n++; const x = p % W + DX[d], y = (p / W | 0) + DY[d]; if (x < 0 || y < 0 || x >= W || y >= H) break; p = y * W + x; const k = kind.get(p); if (k === 'x') break; if (k !== undefined) { const r = (on[k] ? BACK : SLASH)[d]; if (st.mir[k][1]) todo.push([p, d, n]); d = r; } } } }
  return far;
}
