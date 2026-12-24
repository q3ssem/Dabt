// The caravan's two kinds of puzzle. The rules alone: no drawing, no sound, no words.
/* ---------- the well: jars of known size, one of them must hold just what the camel drinks ---------- */
/** moves: ['f', i] fill at the well, ['e', i] pour away, ['p', i, j] pour from i into j */
export function pour(s, a, [k, i, j]) { const b = a.slice(); if (k === 'f') b[i] = s.jars[i]; else if (k === 'e') b[i] = 0; else { const n = Math.min(b[i], s.jars[j] - b[j]); b[i] -= n; b[j] += n; } return b; }
export const can = (s, a, [k, i, j]) => k === 'f' ? !s.dry && a[i] < s.jars[i] : k === 'e' ? !s.dry && a[i] > 0 : i !== j && a[i] > 0 && a[j] < s.jars[j];
export const watered = (s, a) => s.dry ? a.filter(v => v === s.want).length >= (s.twice ? 2 : 1) : a.includes(s.want);
const every = s => { const l = []; s.jars.forEach((_, i) => { l.push(['f', i], ['e', i]); s.jars.forEach((_, j) => i !== j && l.push(['p', i, j])); }); return l; };
/** the shortest way from here: a list of moves, or null */
export function way(s, a) { const seen = new Map([[a.join(), null]]), q = [a]; for (let h = 0; h < q.length; h++) { const x = q[h]; if (watered(s, x)) { const r = []; let k = x.join(); while (seen.get(k)) { const [p, m] = seen.get(k); r.unshift(m); k = p; } return r; } for (const m of every(s)) if (can(s, x, m)) { const y = pour(s, x, m); if (!seen.has(y.join())) { seen.set(y.join(), [x.join(), m]); q.push(y); } } } return null; }
/* ---------- the road of stars: to the nearest star left in the row or the column, never straight back ---------- */
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], COLS = 6, ROWS = 8;
/** road: the stars lit so far, in order. Gives the stars that may come next */
export function nexts(s, road) { const at = road[road.length - 1], lit = new Set(road), out = []; let back = -1; if (road.length > 1) { const p = road[road.length - 2], dx = Math.sign(p % COLS - at % COLS), dy = Math.sign((p / COLS | 0) - (at / COLS | 0)); back = DIR.findIndex(([a, b]) => a === dx && b === dy); }
  DIR.forEach(([a, b], d) => { if (d === back) return; let x = at % COLS + a, y = (at / COLS | 0) + b; for (; x >= 0 && y >= 0 && x < COLS && y < ROWS; x += a, y += b) { const c = y * COLS + x; if (s.stars.includes(c) && !lit.has(c)) { if (c !== s.end || road.length === s.stars.length - 1) out.push(c); return; } } }); return out; }
/** full roads from here, counted up to max; the first one is kept */
export function roads(s, road = [s.start], max = 2) { let n = 0, first = null, steps = 0; const r = road.slice(), go = () => { steps++; if (r.length === s.stars.length) { n++; first ||= r.slice(); return; } for (const c of nexts(s, r)) { r.push(c); go(); r.pop(); if (n >= max) return; } }; go(); return { n, first, steps }; }
