// The sleeves of the tide. Rules alone. Three shelves, four rests on each: rests 0 to 3 are on the top shelf, covered by the third degree of the water, 8 to 11 on the lowest, covered by the first.
// The board: ways: [a, b, ring] two neighbouring rests are joined, and a sleeve passes when it is no wider than the ring; at: [rest, width] of each sleeve, width 1 to 4; clamps: [rest, width] each has to hold a sleeve of just that width; w: the water, 0 to 3.
// At every change of the water, up or down, each sleeve that is under it then grows one wider, up to 4, and each that is bare shrinks one, down to 1.
// Second showing, lid: rests where a cover may stand, the first is where it is; the sleeve under it keeps its width, and can neither come nor go. Third, slit: two clamps behind a slit; a sleeve goes in or out of one only while the mate holds it open.
// s = [water, lid, mate, rest, width, rest, width, …]. m = ['w', 1 | -1], ['go', sleeve, rest], ['lid', rest] or ['by', which].
export const fresh = st => [st.w, st.lid ? st.lid[0] : -1, 0, ...st.at.flat()];
export const under = (r, w) => 3 - (r >> 2) <= w;
const holds = (s, r) => { for (let i = 3; i < s.length; i += 2) if (s[i] === r) return (i - 3) / 2; return -1; };
export const why = (st, s, [a, b, to]) => {
  if (a === 'w') return s[0] + b < 0 || s[0] + b > 3 ? 'edge' : null; if (a === 'by') return !st.slit || b === s[2] ? 'same' : null; if (a === 'lid') return !st.lid || b === s[1] ? 'same' : null;
  const r = s[3 + 2 * b]; if (to === r) return 'same'; const k = st.ways.find(([x, y]) => x === r && y === to || y === r && x === to); if (!k) return 'far'; if (r === s[1] || to === s[1]) return 'cover'; if (holds(s, to) >= 0) return 'busy';
  if (st.slit && st.slit.some((c, i) => (c === r || c === to) && s[2] !== i)) return 'slit'; return s[4 + 2 * b] > k[2] ? 'ring' : null;
};
export const apply = (st, s, [a, b, to]) => { const n = s.slice(); if (a === 'by') n[2] = b; else if (a === 'lid') n[1] = b; else if (a === 'go') n[3 + 2 * b] = to; else { n[0] += b; for (let i = 3; i < n.length; i += 2) if (n[i] !== n[1]) n[i + 1] = Math.max(1, Math.min(4, n[i + 1] + (under(n[i], n[0]) ? 1 : -1))); } return n; };
export const moves = (st, s) => { const o = [['w', 1], ['w', -1]]; st.at.forEach((_, i) => { for (const [x, y] of st.ways) { if (x === s[3 + 2 * i]) o.push(['go', i, y]); if (y === s[3 + 2 * i]) o.push(['go', i, x]); } }); for (const r of st.lid || []) o.push(['lid', r]); if (st.slit) o.push(['by', 0], ['by', 1]); return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
/** how much every clamp still lacks: five when it is empty */
export const near = (st, s) => st.clamps.reduce((z, [r, w]) => { const i = holds(s, r); return z + (i < 0 ? 5 : Math.abs(s[4 + 2 * i] - w)); }, 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { slit, ...o } = st; if (st.show > 2) return o; const { lid, ...q } = o; return q; };
