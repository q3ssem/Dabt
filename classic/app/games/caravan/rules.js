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
/* ---------- the gate: one stone in every hollow, no step higher than one notch, nothing over the mark ---------- */
/** s: base, cap (one each for every place, from the way in), from, to, stones (a number, or [a, b] for a wide one). put: for each place its height of stone, or 0 */
export const tops = (s, put) => put.map((t, i) => t ? s.base[i] + t : 0);
/** what is wrong now: places over their mark, and steps that are too high; step i lies before place i, the last one is the way out */
export function faults(s, put) { const h = tops(s, put), over = [], step = []; h.forEach((v, i) => { if (v > s.cap[i]) over.push(i); const p = i ? h[i - 1] : s.entry; if (v && p && Math.abs(v - p) > 1) step.push(i); }); const z = h[h.length - 1]; if (z && Math.abs(z - s.to) > 1) step.push(h.length); return { over, step }; }
export const crossed = (s, put) => put.every(Boolean) && (f => !f.over.length && !f.step.length)(faults(s, put));
/** every way to lay the stones, as lists of [stone, place, turned]; ways that look the same count once */
export function laid(s, max = 2) { const n = s.base.length, put = new Array(n).fill(0), used = s.stones.map(() => false), seen = new Set, out = [], lay = []; let steps = 0;
  const go = i => { if (out.length >= max) return; steps++; if (i === n) { if (crossed(s, put)) { const k = put.join(); if (!seen.has(k)) { seen.add(k); out.push(lay.map(q => q.slice())); } } return; } const tried = new Set;
    s.stones.forEach((t, j) => { if (used[j] || tried.has(String(t))) return; tried.add(String(t)); for (const turn of Array.isArray(t) ? [0, 1] : [0]) { const v = Array.isArray(t) ? turn ? [t[1], t[0]] : t : [t]; if (i + v.length > n) continue; v.forEach((x, k) => put[i + k] = x); const f = faults(s, put); if (!f.over.length && !f.step.some(x => x < n || i + v.length === n)) { used[j] = true; lay.push([j, i, turn]); go(i + v.length); lay.pop(); used[j] = false; } v.forEach((x, k) => put[i + k] = 0); } }); }; go(0); return { out, steps }; }
/* ---------- the broken jar: pieces go in from the top, straight down, past nothing that is already there ---------- */
/** a piece is a list of [row, column]; turned a quarter to the right and moved to the corner */
export const turnPiece = p => { const q = p.map(([r, c]) => [c, -r]), a = Math.min(...q.map(x => x[0])), b = Math.min(...q.map(x => x[1])); return q.map(([r, c]) => [r - a, c - b]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); };
export const placeAt = (p, r, c) => p.map(([a, b]) => [a + r, b + c]);
/** may these cells go in? '' yes, 'out' over the rim, 'hole' where no clay belongs, 'on' on another piece, 'way' the road down is shut. full: a set of taken cells, r*W+c */
export function slide(s, full, cells) { const k = ([r, c]) => r * s.W + c; if (cells.some(([r, c]) => r < 0 || c < 0 || r >= s.H || c >= s.W)) return 'out'; if (cells.some(x => s.off.includes(k(x)))) return 'hole'; if (cells.some(x => full.has(k(x)))) return 'on'; return cells.some(([r, c]) => { for (let a = 0; a < r; a++) if (full.has(a * s.W + c)) return true; return false; }) ? 'way' : ''; }
/** the ways to fill the jar, whatever the order */
export function mended(s, max = 2) { const N = s.W * s.H, full = new Set(s.off), used = s.pieces.map(() => false), forms = s.pieces.map(p => { const o = []; let q = placeAt(p, 0, 0); for (let i = 0; i < 4; i++) { q = turnPiece(q); if (!o.some(x => String(x) === String(q))) o.push(q); } return o; }), name = forms.map(f => f.map(String).sort()[0]), out = [], lay = []; let steps = 0;
  const go = () => { if (out.length >= max) return; steps++; let e = 0; while (e < N && full.has(e)) e++; if (e === N) { out.push(lay.map(x => x)); return; } const r = e / s.W | 0, c = e % s.W, tried = new Set; forms.forEach((f, j) => { if (used[j] || tried.has(name[j])) return; tried.add(name[j]); for (const q of f) { const cells = placeAt(q, r, c - q[0][1]); if (cells.some(([a, b]) => b < 0 || b >= s.W || a >= s.H || full.has(a * s.W + b))) continue; cells.forEach(([a, b]) => full.add(a * s.W + b)); used[j] = true; lay.push([j, cells]); go(); lay.pop(); used[j] = false; cells.forEach(([a, b]) => full.delete(a * s.W + b)); } }); }; go(); return { out, steps }; }
/** an order in which they can all go in, or null */
export function order(s, lay) { const left = lay.slice(), full = new Set, out = []; while (left.length) { const i = left.findIndex(([, c], k) => !slide(s, full, c) && left.every(([, d], q) => q === k || !d.some(([r, b]) => c.some(([a, e]) => e === b && a < r)))); if (i < 0) return null; const x = left.splice(i, 1)[0]; x[1].forEach(([r, c]) => full.add(r * s.W + c)); out.push(x); } return out; }
