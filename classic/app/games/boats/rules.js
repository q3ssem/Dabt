// Boats that glide until something stops them. They are each other’s brakes.
// The rules alone: no drawing, no sound, no words.
export const W = 7, H = 10, N = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export function slide(rock, p, d, a, b) { let x = p % W, y = p / W | 0; for (;;) { const u = x + DX[d], v = y + DY[d], q = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || rock[q] || q === a || q === b) return y * W + x; x = u; y = v; } }
export function route(st, from) {
  const rock = new Uint8Array(N); st.rocks.forEach(p => rock[p] = 1); const seen = new Int32Array(N * N * N).fill(-1), q = [from[0] * N * N + from[1] * N + from[2]]; seen[q[0]] = -2;
  for (let i = 0; i < q.length; i++) {
    const s = q[i], p = [s / N / N | 0, (s / N | 0) % N, s % N];
    if (p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1])) { const o = []; let k = s; while (seen[k] !== -2) { const v = seen[k]; o.unshift(v % 12); k = v / 12 | 0; } return o; }
    for (let j = 0; j < 3; j++) for (let d = 0; d < 4; d++) { const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]); if (n === p[j]) continue; const z = p.slice(); z[j] = n; const u = z[0] * N * N + z[1] * N + z[2]; if (seen[u] === -1) { seen[u] = s * 12 + j * 4 + d; q.push(u); } }
  }
  return null;
}
