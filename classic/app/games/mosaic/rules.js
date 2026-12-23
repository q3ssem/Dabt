// Picture logic. Numbers say how many stones sit together in each line; some numbers are missing.
// The rules alone: no drawing, no sound, no words.
export const W = 10, H = 14;
export const runs = v => { const o = []; let n = 0; for (const x of v) if (x) n++; else if (n) { o.push(n); n = 0; } if (n) o.push(n); return o; };
export function clues(st) { const a = [...st.art].map(c => c !== '.'); return { rows: Array.from({ length: H }, (_, y) => st.hr.includes(y) ? null : runs(a.slice(y * W, y * W + W))), cols: Array.from({ length: W }, (_, x) => st.hc.includes(x) ? null : runs(Array.from({ length: H }, (_, y) => a[y * W + x]))) }; }
export const LINES = W + H, cells = i => i < H ? Array.from({ length: W }, (_, x) => i * W + x) : Array.from({ length: H }, (_, y) => y * W + i - H);
// every arrangement of a clue, once, as bit patterns
export const book = new Map(), ways = (c, n) => { const k = n + ':' + c; let o = book.get(k); if (!o) { o = []; const go = (i, at, v) => { if (i === c.length) { o.push(v); return; } for (let s = at; s + c[i] <= n; s++) go(i + 1, s + c[i] + 1, v | (1 << c[i]) - 1 << s); }; go(0, 0, 0); book.set(k, o); } return o; };
/** the next thing a careful player could know: { line } when one line settles a cell, { cell } when supposing the opposite ends in a clash */
export function think(st, m) {
  const { rows, cols } = clues(st), L = [...rows, ...cols].map((c, i) => c && ways(c, i < H ? W : H)), on = new Uint16Array(LINES), of = new Uint16Array(LINES);
  const put = (a, b, i, j, v) => { const x = v ? a : b, o = i < H ? H + j : j, k = i < H ? i : i - H; x[i] |= 1 << j; x[o] |= 1 << k; };
  m.forEach((v, p) => { if (v !== null) put(on, of, p / W | 0, p % W, v); });
  const look = (a, b, i) => { let x = -1, z = -1; for (const w of L[i]) if ((w & a[i]) === a[i] && !(w & b[i])) { x &= w; z &= ~w; } if (x === -1) return null; const full = (1 << (i < H ? W : H)) - 1; return [x & full & ~a[i], z & full & ~b[i]]; };
  for (let i = 0; i < LINES; i++) if (L[i]) { const r = look(on, of, i); if (r && (r[0] | r[1])) return { line: i }; }
  for (let p = 0; p < W * H; p++) if (m[p] === null) for (const v of [0, 1]) { const a = on.slice(), b = of.slice(); put(a, b, p / W | 0, p % W, v); for (let go = true; go;) { go = false; for (let i = 0; i < LINES; i++) if (L[i]) { const r = look(a, b, i); if (!r) return { cell: p }; if (r[0] | r[1]) { go = true; for (let j = 0; j < (i < H ? W : H); j++) if (r[0] >> j & 1) put(a, b, i, j, 1); else if (r[1] >> j & 1) put(a, b, i, j, 0); } } } }
  return null;
}
