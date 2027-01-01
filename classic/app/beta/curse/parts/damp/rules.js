// The memory of the water. Rules alone. A wall of panels, four across: row 0 is a ledge that never gets wet, rows 1, 2 and 3 are covered by the water from its third, second and first degree.
// The board: wall: 16 marks by rows, '#' no panel, 'o' has to be wet at the end, '-' has to be dry, '_' the ledge; wet: the cells that are wet at first; sponge: where the sponge is; w: the water, 0 to 3.
// Water wets what it covers, and leaves it wet when it goes. The sponge goes in a straight line over bare panels and dries all it passes.
// Second showing, lid: the cells where a cover may stand, the first is where it is: what lies under it is neither wetted nor dried, and nothing passes over it. Third, next: a second wall of marks: a mate keeps the first print when told, and then the second is wanted.
// s = [water, wet as bits, sponge, place of the cover or -1, prints kept]. m = [0, 1 | -1] the water, [1, cell] the sponge, [2, cell] the cover, [3, 0] keep the print.
// Won when the wanted print is there with no water on it, and the print before it is kept.
export const fresh = st => [st.w, st.wet.reduce((a, c) => a | 1 << c, 0), st.sponge, st.lid ? st.lid[0] : -1, 0];
export const bare = (c, w) => 3 - (c >> 2) >= w;
export const want = (st, s) => st.next && s[4] ? st.next : st.wall;
/** the cells between a and b, b with them, or nothing when they are not in one line */
export const line = (a, b) => { const r = a >> 2, q = b >> 2, x = a & 3, y = b & 3; if (a === b || r !== q && x !== y) return null; const d = Math.sign(q - r) * 4 + Math.sign(y - x), o = []; for (let c = a; c !== b;) o.push(c += d); return o; };
export const wrong = (st, s) => { const W = want(st, s); let n = 0; for (let c = 4; c < 16; c++) if (W[c] !== '#' && (W[c] === 'o') !== !!(s[1] >> c & 1)) n++; return n; };
export const why = (st, s, [a, b]) => {
  const [w, , p, l] = s; if (a === 0) return w + b < 0 || w + b > 3 ? 'edge' : bare(p, w + b) ? null : 'sponge';
  if (a === 1) { if (b === p) return 'same'; const L = line(p, b); if (!L) return 'line'; for (const c of L) { if (st.wall[c] === '#') return 'gap'; if (c === l) return 'under'; if (!bare(c, w)) return 'deep'; } return null; }
  if (a === 2) return !st.lid || b === l ? 'same' : b === p ? 'busy' : bare(l, w) && bare(b, w) ? null : 'sunk';
  return !st.next || s[4] ? 'same' : w || wrong(st, s) ? 'print' : null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 0) { n[0] += b; for (let c = 4; c < 16; c++) if (!bare(c, n[0]) && st.wall[c] !== '#' && c !== s[3]) n[1] |= 1 << c; } else if (a === 1) { for (const c of line(s[2], b) || [b]) n[1] &= ~(1 << c); n[2] = b; } else if (a === 2) n[3] = b; else n[4] = 1; return n; };
export const moves = (st, s) => { const o = [[0, 1], [0, -1]]; for (let c = 0; c < 16; c++) if (c !== s[2] && ((c & 3) === (s[2] & 3) || c >> 2 === s[2] >> 2)) o.push([1, c]); for (const c of st.lid || []) o.push([2, c]); if (st.next) o.push([3, 0]); return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
/** how many panels are not as wanted, and how much water is on them; a print not yet kept counts for what the second asks to change */
export const near = (st, s) => wrong(st, s) + s[0] + (st.next && !s[4] ? 1 + [...st.wall].filter((v, c) => v !== st.next[c]).length : 0);
export const won = (st, s) => !s[0] && !wrong(st, s) && (!st.next || s[4] === 1);
export const key = s => s.join();
export const plain = st => { const { next, ...o } = st; if (st.show > 2) return o; const { lid, ...q } = o; return q; };
