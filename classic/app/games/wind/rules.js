// Wind postman: turn the vanes, collect both stamps, enter the post house from below.
// The rules alone: no drawing, no sound, no words.
export const D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
// The first `spin` vanes turn a quarter clockwise after every pass.
export function fly(s, h) { h = h.slice(); let q = s.start, d = 0, m = 0; const seen = new Set, path = [{ q, d, m }];
  for (;;) { const v = s.vanes.indexOf(q); if (v >= 0) d = h[v]; path[path.length - 1].out = d; const k = q * 4 + d + ':' + m + ':' + h.slice(0, s.spin).join(''); if (v >= 0 && v < s.spin) h[v] = (h[v] + 1) % 4; if (seen.has(k)) return { path, end: 'loop' }; seen.add(k);
    const r = (q / 6 | 0) + D[d][0], c = q % 6 + D[d][1], n = r * 6 + c; if (r < 0 || c < 0 || r > 9 || c > 5) return { path, end: 'edge' }; if (s.walls.includes(n)) return { path, end: 'wall' };
    if (n === s.goal) { if (d) return { path, end: 'side' }; if (m !== 3) return { path, end: 'miss' }; path.push({ q: n, d, m }); return { path, end: 'win' }; }
    const w = s.stamps.indexOf(n); if (w >= 0) m |= 1 << w; path.push({ q: n, d, m }); q = n; } }
