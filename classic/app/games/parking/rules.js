// Harbour car park: 6×10 bays. The red car leaves through the gate under the third column.
// The rules alone: no drawing, no sound, no words.
/* rules, shared with the checker */
export const startOf = cars => cars.map(c => c[3] ? c[0] : c[1]);
export function range(cars, p, i) {
  const o = new Int8Array(60).fill(-1); cars.forEach((c, j) => { for (let k = 0; k < c[2]; k++) o[c[3] ? (p[j] + k) * 6 + c[1] : c[0] * 6 + p[j] + k] = j; });
  const c = cars[i], n = c[3] ? 10 : 6, at = k => c[3] ? o[k * 6 + c[1]] : o[c[0] * 6 + k]; let a = 0, b = 0;
  while (p[i] + a > 0 && at(p[i] + a - 1) < 0) a--; while (p[i] + c[2] + b < n && at(p[i] + c[2] + b) < 0) b++; return [a, b, !i && p[i] + c[2] + b === n];
}
export function route(cars, p0) { // shortest solution, breadth first on packed positions
  const n = cars.length, mul = []; let m = 1; for (const c of cars) { mul.push(m); m *= (c[3] ? 10 : 6) - c[2] + 1; }
  const stp = cars.map(c => c[3] ? 6 : 1), base = cars.map(c => c[3] ? c[1] : c[0] * 6), len = cars.map(c => c[2]), max = cars.map(c => (c[3] ? 10 : 6) - c[2]);
  const key = p => { let k = 0; for (let i = 0; i < n; i++) k += p[i] * mul[i]; return k; };
  const P = [Uint8Array.from(p0)], par = [-1], mv = [0], seen = new Set([key(p0)]), o = new Uint8Array(60);
  for (let h = 0; h < P.length; h++) { const p = P[h], K = key(p); o.fill(0); for (let i = 0; i < n; i++) for (let k = 0, q = base[i] + p[i] * stp[i]; k < len[i]; k++, q += stp[i]) o[q] = 1;
    for (let i = 0; i < n; i++) for (const s of [1, -1]) for (let d = 1; ; d++) { const np = p[i] + d * s;
      if (np > max[i]) { if (!i && s > 0) { const r = [[0, d + 1]]; for (let x = h; par[x] >= 0; x = par[x]) r.unshift([mv[x] >> 5, (mv[x] & 31) - 12]); return r; } break; }
      if (np < 0) break; if (o[base[i] + (s > 0 ? np + len[i] - 1 : np) * stp[i]]) break;
      const k = K + d * s * mul[i]; if (seen.has(k)) continue; seen.add(k); const q = p.slice(); q[i] = np; P.push(q); par.push(h); mv.push(i << 5 | (d * s + 12)); } }
  return null;
}
