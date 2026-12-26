// Where feet may go: land is a list of outlines [x, y, x, y, …], blocks the ones that stand in the way. A way is found over a fine net and then drawn straight wherever the straight line is free.
export const in1 = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
export const free = (d, x, y) => d.land.some(p => in1(p, x, y)) && !d.blocks?.some(p => in1(p, x, y));
export function ways(d, N = 5) {
  const W = Math.ceil(d.w / N) + 1, H = 153, ok = new Uint8Array(W * H), at = i => [i % W * N, (i / W | 0) * N]; for (let i = 0; i < W * H; i++) ok[i] = free(d, ...at(i)) ? 1 : 0;
  // room: how far the nearest edge is, so that nobody walks on the rim of a thing while there is ground beside it
  const D0 = new Float32Array(W * H).fill(1e9); for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0; if (!ok[i]) D0[i] = 0; else if (!x || !y || x === W - 1 || y === H - 1) D0[i] = N / 2; } for (const back of [0, 1]) for (let j = 0; j < W * H; j++) { const i = back ? W * H - 1 - j : j, x = i % W, y = i / W | 0; for (const [u, v] of back ? [[1, 0], [0, 1], [1, 1], [-1, 1]] : [[-1, 0], [0, -1], [-1, -1], [1, -1]]) { const a = x + u, b = y + v; if (a >= 0 && b >= 0 && a < W && b < H) D0[i] = Math.min(D0[i], D0[b * W + a] + Math.hypot(u, v) * N); } }
  const room = (x, y) => D0[Math.max(0, Math.min(H - 1, Math.round(y / N))) * W + Math.max(0, Math.min(W - 1, Math.round(x / N)))], WIDE = 13;
  const near = (x, y) => { let b = -1, m = 1e9; for (let i = 0; i < W * H; i++) if (ok[i]) { const [u, v] = at(i), e = (u - x) ** 2 + (v - y) ** 2; if (e < m) { m = e; b = i; } } return b; };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2.5), least = Math.min(WIDE, room(...a), room(...b)) - 2; for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; if (!free(d, x, y) || room(x, y) < least) return false; } return true; };
  /** the points to pass from one place to another; what cannot be stood on becomes the nearest that can */
  const route = (x0, y0, x1, y1, exact) => {
    let goal = near(x1, y1); if (!exact && D0[goal] < WIDE) { const [u, v] = at(goal); let b = -1; for (let i = 0; i < W * H; i++) { const [x, y] = at(i), m = Math.hypot(x - u, y - v); if (ok[i] && m < 22 && D0[i] - m * .35 > b) { b = D0[i] - m * .35; goal = i; } } } const end = free(d, x1, y1) && (exact || room(x1, y1) >= WIDE - 2) ? [x1, y1] : at(goal), from = [x0, y0]; if (clear(from, end)) return [end];
    const s = near(x0, y0), D = new Float32Array(W * H).fill(1e9), P = new Int32Array(W * H).fill(-1), heap = [[0, s]]; D[s] = 0; const [gx, gy] = at(goal);
    while (heap.length) { let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i; const [, c] = heap[m]; heap[m] = heap[heap.length - 1]; heap.pop(); if (c === goal) break;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const x = c % W + u, y = (c / W | 0) + v, n = y * W + x; if (!u && !v || x < 0 || y < 0 || x >= W || y >= H || !ok[n]) continue; const e = D[c] + Math.hypot(u, v) * N * (1 + 2.5 * Math.max(0, 1 - D0[n] / WIDE)); if (e < D[n] - .01) { D[n] = e; P[n] = c; heap.push([e + Math.hypot(x * N - gx, y * N - gy), n]); } } }
    if (P[goal] < 0) return []; const L = [end]; for (let c = goal; c !== s; c = P[c]) L.unshift(at(c)); const o = []; let a = from, i = 0; while (i < L.length) { let j = L.length - 1; while (j > i && !clear(a, L[j])) j--; o.push(L[j]); a = L[j]; i = j + 1; } return o;
  };
  route.room = room; route.near = (x, y) => at(near(x, y)); return route;
}
