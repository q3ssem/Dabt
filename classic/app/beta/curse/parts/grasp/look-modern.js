// The reach of the grip: a wall of holds and a climber on it. A hand or a foot is dragged from hold to hold.
// Where things stand, so that they can be moved to the place later:
const STEP = 51, GX = 36, GY = 62, STAND = [[140, 548], [290, 548]], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const at = (st, h) => [GX + st.holds[h][0] * STEP, GY + st.holds[h][1] * STEP];
const pose = (st, s) => { const p = { f: s[4] }; for (const i of [0, 1, 2, 3]) [p[i + '.x'], p[i + '.y']] = at(st, s[i]); if (st.loose) p.m = STAND[s[5]][0]; return p; };
const handles = (st, s) => [...[0, 1, 2, 3].map(i => { const [x, y] = at(st, s[i]); return { id: String(i), x, y, w: 40, h: 40, free: true, r: -Math.PI / 2, d: 15, say: i < 2 ? 'hand' : 'foot', to: st.holds.map((_, h) => h).filter(h => h !== s[i]).map(h => { const [a, b] = at(st, h); return { m: [i, h], x: a, y: b, w: 34, h: 34, r: 30 }; }) }; }),
  ...(st.fold ? [1 - s[4], s[4]].map(k => { const [x, y] = at(st, st.fold[k]); return { id: 'fold' + k, x, y, w: 40, h: 40, tap: ['fold'], under: .4, mark: k !== s[4] }; }) : []), ...(st.loose ? [{ id: 'm', x: STAND[s[5]][0], y: STAND[0][1] - 24, w: 44, h: 56, d: 20, say: 'mate', to: [0, 1].filter(k => k !== s[5]).map(k => ({ m: ['by', k], x: STAND[k][0], y: STAND[k][1] - 24 })) }] : [])];
const tells = st => st.holds.map((h, i) => [...at(st, i), 40, 40, st.goal.includes(i) ? 'goal' : st.loose?.includes(i) ? 'loosened' : ['', 'forhand', 'forfoot', 'forboth'][h[2]]]);
function draw(g, { st, s, p, c, hold }) {
  const G = st.goal.map(h => at(st, h)), i = hold !== null && /^\d$/.test(hold) ? +hold : -1; A.ledge(g, (G[0][0] + G[1][0]) / 2, G[0][1], G[2][1], G[1][0] - G[0][0] + 62, c);
  if (st.fold) A.hinge(g, ...at(st, st.fold[0]), ...at(st, st.fold[1]), p.f, c);
  st.holds.forEach((h, k) => { const [x, y] = at(st, k); if (!R.there(st, s, k)) return A.gone(g, x, y, h[2], c); A.hold(g, x, y, h[2], c, { fold: st.fold?.includes(k), goal: st.goal.indexOf(k) }); const l = st.loose ? st.loose.indexOf(k) : -1; if (l >= 0) A.crack(g, x, y, l, s[5] === l, c); });
  if (i >= 0) st.holds.forEach((_, h) => { if (h !== s[i] && !R.check(st, s, i, h)) A.open(g, ...at(st, h), c); });
  A.climber(g, [0, 1, 2, 3].map(k => [p[k + '.x'], p[k + '.y']]), i, c); if (st.loose) { [0, 1].forEach(k => A.tag(g, STAND[k][0] + 32, STAND[k][1] - 22, k, s[5] === k, c)); A.friend(g, p.m, STAND[0][1], c); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'fold' ? 'creak' : 'hit' });
