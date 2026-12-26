// Where feet may go: land is a list of outlines [x, y, x, y, …], blocks the ones that stand in the way. A way is found over a fine net and then drawn straight wherever the straight line is free.
export const in1 = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
export const free = (d, x, y) => d.land.some(p => in1(p, x, y)) && !d.blocks?.some(p => in1(p, x, y));
export function ways(d, N = 5) {
  const W = Math.ceil(d.w / N) + 1, H = 153, ok = new Uint8Array(W * H), at = i => [i % W * N, (i / W | 0) * N]; for (let i = 0; i < W * H; i++) ok[i] = free(d, ...at(i)) ? 1 : 0;
  const near = (x, y) => { let b = -1, m = 1e9; for (let i = 0; i < W * H; i++) if (ok[i]) { const [u, v] = at(i), e = (u - x) ** 2 + (v - y) ** 2; if (e < m) { m = e; b = i; } } return b; };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2.5); for (let i = 1; i < n; i++) if (!free(d, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  /** the points to pass from one place to another; what cannot be stood on becomes the nearest that can */
  return (x0, y0, x1, y1) => {
    const goal = near(x1, y1), end = free(d, x1, y1) ? [x1, y1] : at(goal), from = [x0, y0]; if (clear(from, end)) return [end];
    const s = near(x0, y0), D = new Float32Array(W * H).fill(1e9), P = new Int32Array(W * H).fill(-1), heap = [[0, s]]; D[s] = 0; const [gx, gy] = at(goal);
    while (heap.length) { let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i; const [, c] = heap[m]; heap[m] = heap[heap.length - 1]; heap.pop(); if (c === goal) break;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const x = c % W + u, y = (c / W | 0) + v, n = y * W + x; if (!u && !v || x < 0 || y < 0 || x >= W || y >= H || !ok[n]) continue; const e = D[c] + Math.hypot(u, v) * N; if (e < D[n] - .01) { D[n] = e; P[n] = c; heap.push([e + Math.hypot(x * N - gx, y * N - gy), n]); } } }
    if (P[goal] < 0) return []; const L = [end]; for (let c = goal; c !== s; c = P[c]) L.unshift(at(c)); const o = []; let a = from, i = 0; while (i < L.length) { let j = L.length - 1; while (j > i && !clear(a, L[j])) j--; o.push(L[j]); a = L[j]; i = j + 1; } return o;
  };
}
