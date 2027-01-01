// The chain of the call: a yard of cells seen from above, two mates on it, and under it the keys of the call and of the hand.
// Where things stand, so that they can be moved to the place later:
const CELL = 76, GX = 25, GY = 22, CALL = [132, 480], HAND = [298, 480], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const at = (st, c) => [GX + (c % st.W + .5) * CELL, GY + ((c / st.W | 0) + .5) * CELL];
const pose = (st, s) => { const [a, b] = [at(st, s[0]), at(st, s[1])], h = [a, b][s[2]]; return { '0x': a[0], '0y': a[1], '1x': b[0], '1y': b[1], fx: h[0], fy: h[1] }; };
const handles = (st, s) => [...[0, 1].map(i => { const [x, y] = at(st, s[i]), c = s[i], to = []; for (const [u, v, e] of [[0, -1, c - st.W], [1, 0, c + 1], [0, 1, c + st.W], [-1, 0, c - 1]]) { const a = c % st.W + u, b = (c / st.W | 0) + v; if (a >= 0 && b >= 0 && a < st.W && b < st.H) to.push({ m: [i, e], x: x + u * CELL, y: y + v * CELL, bx: x + u * CELL * .5, by: y + v * CELL * .5 }); } return { id: 'p' + i, x, y, w: 50, h: 62, say: i ? 'small' : 'big', d: 34, to }; }), { id: 'call', x: CALL[0], y: CALL[1], w: 126, h: 62, tap: ['call'] }, { id: 'hand', x: HAND[0], y: HAND[1], w: 126, h: 62, tap: ['hand'] }];
const tells = st => [...st.posts.map((c, k) => [...at(st, c), CELL, CELL, st.twin === k ? 'twinned' : 'post']), ...st.home.map(c => [...at(st, c), CELL, CELL, 'home']), ...(st.narrow || []).map(c => [...at(st, c), CELL - 2, CELL, 'narrowed']), ...st.walls.map(c => [...at(st, c), CELL, CELL, 'stone'])];
function draw(g, { st, s, p, c, now }) {
  for (let i = 0; i < st.W * st.H; i++) A.ground(g, ...at(st, i), CELL, (i % st.W + (i / st.W | 0)) % 2, c); st.home.forEach((h, i) => A.home(g, ...at(st, h), CELL, i, c, s[i] === h));
  const o = s[s[2]], [fx, fy] = at(st, o); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let n = 0, q = o; for (;;) { const a = q % st.W + u, b = (q / st.W | 0) + v; if (a < 0 || b < 0 || a >= st.W || b >= st.H) break; q = b * st.W + a; if (st.walls.includes(q)) break; n++; } if (n) A.beam(g, fx, fy, u, v, n * CELL, c, now); }
  st.posts.forEach((h, k) => A.post(g, ...at(st, h), s[3 + k], R.goal(st, k), c)); if (st.twin !== undefined && s.at(-1)) A.last(g, ...at(st, st.posts[st.twin]), s.at(-1) - 1, c); for (const h of st.narrow || []) A.narrow(g, ...at(st, h), CELL, c); for (const h of st.walls) A.wall(g, ...at(st, h), CELL, c);
  const L = [0, 1].sort((a, b) => p[a + 'y'] - p[b + 'y']); for (const i of L) A.walker(g, p[i + 'x'], p[i + 'y'] + 26, i, c, s[2] === i); A.flag(g, p.fx + 19, p.fy - 22 + (s[2] ? 8 : 0), c);
  A.key(g, ...CALL, 'call', !R.why(st, s, ['call']), c); A.key(g, ...HAND, 'hand', !R.why(st, s, ['hand']), c);
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'call' ? 'creak' : 'hit' });
