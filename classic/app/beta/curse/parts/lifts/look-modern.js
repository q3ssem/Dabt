// The lifts of the float: the side of the harbour, five platforms on their guides, the keys of the tide and its gauge at the right.
// Where things stand, so that they can be moved to the place later:
const X = i => 50 + i * 67, Y = h => 462 - h * 56, KEY = [[384, 110], [384, 176]], GAUGE = [384, 352], QUAY = [384, 552], FEET = 552, RODY = 500, B = 557, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const n = st => st.guide.length, sea = w => 520 - w * 15, spot = by => by < 0 ? QUAY : [X(by) + 4, FEET];
const pose = (st, s) => ({ w: sea(s[0]), ...Object.fromEntries(st.guide.map((_, i) => ['h' + i, Y(R.high(st, s, i))])), ...(st.mate ? { m: spot(s[n(st) + 1])[0] } : {}) });
const handles = (st, s) => [...[1, -1].map((z, i) => ({ id: 'w' + z, x: KEY[i][0], y: KEY[i][1], w: 48, h: 48, tap: ['w', z] })), ...st.guide.map((_, i) => ({ id: 'p' + i, x: X(i), y: Y(R.high(st, s, i)) - 12, w: 50, h: 50, tap: ['lock', i], ay: 12 })),
  ...(st.mate ? [{ id: 'm', x: spot(s[n(st) + 1])[0], y: FEET - 22, w: 40, h: 48, d: 18, say: 'mate', to: [-1, ...st.guide.keys()].filter(i => i !== s[n(st) + 1]).map(i => ({ m: ['by', i], x: spot(i)[0], y: FEET - 22 })) }] : [])];
const tells = (st, s) => [...st.goal.map(([h], i) => [X(i), Y(h) - 13, 54, 52, 'goal']), ...st.guide.map((_, i) => [X(i), 290, 56, 380, 'guide']), [GAUGE[0], GAUGE[1] - 48, 40, 130, 'gauge'], ...(st.rod ? [[(X(st.rod[0]) + X(st.rod[1])) / 2, RODY, X(st.rod[1]) - X(st.rod[0]) + 30, 26, 'bolt']] : [])];
function draw(g, { st, s, p, c, now }) {
  const k = n(st), by = s[k + 1]; A.water(g, p.w, c, now, B); st.goal.forEach(([h, l], i) => A.goal(g, X(i), Y(h), l, c, R.high(st, s, i) === h && (s[i + 1] >= 0 ? 1 : 0) === l && by !== i));
  st.guide.forEach((G, i) => { A.guide(g, X(i), Y(G[3]), Y(G[0]), c); for (const h of st.hooks[i]) A.hook(g, X(i), Y(h), c); for (const h of new Set(G)) { const L = [0, 1, 2, 3].filter(w => G[w] === h); A.degrees(g, X(i), Y(h) + 17, L, c, L.includes(s[0])); } });
  for (const i of st.arms) A.arm(g, X(i), X(i + 1), p['h' + i], c); st.guide.forEach((_, i) => A.platform(g, X(i), p['h' + i], i, s[i + 1] >= 0 && by !== i, c)); if (st.rod) A.bolt(g, X(st.rod[0]), X(st.rod[1]), RODY, c);
  if (by >= 0) A.rope(g, X(by) + 4, FEET - 44, p['h' + by] + 6, c); A.gauge(g, ...GAUGE, s[0], c); [1, -1].forEach((z, i) => A.key(g, ...KEY[i], z > 0, c, s[0] + z < 0 || s[0] + z > 3)); if (st.mate) A.friend(g, p.m, FEET, c, by >= 0);
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'w' ? 'wave' : 'hit' });
