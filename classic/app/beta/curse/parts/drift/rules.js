// The letters of the current. Rules alone. Pools, four across and four down, with floats in them. Every change of the water by a degree moves all the floats at once, each by the arrow its pool has for a rise or for a fall.
// The board: up and down: 16 marks each, the way the current goes from that pool in a rise and in a fall, 0 east, 1 south, 2 west, 3 north, '-' still, '#' no pool; at: the pool of each float; home: the pocket of each; posts: [pool, pool] passages where a bar can stand; bars: the post of each bar; w: the water, 0 to 3.
// A float stays where it is when a bar stands across its way, when another lay in the pool it goes to as the water began to move, or when two come to one pool.
// Second showing, loose: [bar, degree] that bar floats, and stops nothing in a change that ends at this degree or above. Third, slit: [post, post] two posts behind a slit: a bar goes in or out of one only while the mate stands by it.
// s = [water, floats…, bars…, mate]. m = ['w', 1 | -1], [bar, post] or ['by', which]. Won when every float lies in its own pocket.
const D = [1, 4, -1, -4], A = st => st.at.length;
export const fresh = st => [st.w, ...st.at, ...st.bars, 0];
/** the pool a current leads to, or -1 */
export const leads = (st, c, z) => { const t = (z > 0 ? st.up : st.down)[c]; return t === '-' || t === '#' ? -1 : c + D[+t]; };
export const stops = (st, s, b, w) => !(st.loose && st.loose[0] === b && w >= st.loose[1]);
/** the bar that stands between two pools, or -1 */
export const across = (st, s, a, b, w) => st.bars.findIndex((_, i) => { const [x, y] = st.posts[s[1 + A(st) + i]]; return (x === a && y === b || x === b && y === a) && stops(st, s, i, w); });
/** where every float goes in a change of the water, and what keeps it */
export const flow = (st, s, z) => { const at = s.slice(1, 1 + A(st)), w = s[0] + z, want = at.map(c => { const t = leads(st, c, z); return t < 0 ? { to: c } : across(st, s, c, t, w) >= 0 ? { to: c, kept: 'bar', by: t } : at.includes(t) ? { to: c, kept: 'full', by: t } : { to: t }; }); return want.map((a, i) => a.to !== at[i] && want.some((b, j) => j !== i && b.to === a.to) ? { to: at[i], kept: 'both', by: a.to } : a); };
export const why = (st, s, [a, b]) => {
  const n = s.length - 1; if (a === 'w') return s[0] + b < 0 || s[0] + b > 3 ? 'edge' : null; if (a === 'by') return !st.slit || b === s[n] ? 'same' : null; const p = s[1 + A(st) + a]; if (p === b) return 'same'; if (st.bars.some((_, i) => s[1 + A(st) + i] === b)) return 'busy';
  return st.slit && st.slit.some((q, i) => (q === p || q === b) && s[n] !== i) ? 'slit' : null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'by') n[n.length - 1] = b; else if (a === 'w') { flow(st, s, b).forEach((f, i) => { n[1 + i] = f.to; }); n[0] += b; } else n[1 + A(st) + a] = b; return n; };
export const moves = (st, s) => [['w', 1], ['w', -1], ...st.bars.flatMap((_, i) => st.posts.map((_, p) => [i, p])), ...(st.slit ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far the floats are from their pockets */
export const near = (st, s) => st.home.reduce((z, h, i) => { const c = s[1 + i]; return z + Math.abs((h & 3) - (c & 3)) + Math.abs((h >> 2) - (c >> 2)); }, 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { slit, ...o } = st; if (st.show > 2) return o; const { loose, ...q } = o; return q; };
