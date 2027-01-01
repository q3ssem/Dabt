// The course of the shift: three rails with the carts above, and under them a lane for every rod, so that its reach is read straight down from the carts; the place to wait below.
// Where things stand, so that they can be moved to the place later:
const STEP = 46, X = k => 61 + k * STEP, RAIL = r => 62 + r * 74, LANE = i => 274 + i * 52, REST = [215, 506], STAND = [[300, 546], [372, 546]], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const C = st => st.carts.length, y = (st, i) => RAIL(st.carts[i][0]);
const pose = (st, s) => ({ ...Object.fromEntries(st.carts.map((_, i) => ['c' + i, s[i]])), ...Object.fromEntries(st.rods.map((_, r) => ['r' + r, s[C(st) + r]])), ...(st.hand ? { m: STAND[s.at(-1)][0] } : {}) });
const handles = (st, s) => [...st.carts.map((_, i) => ({ id: 'c' + i, x: X(s[i]), y: y(st, i), w: 44, h: 54, d: 22, say: 'car', to: [1, -1].map(z => { const r = R.why(st, s, [0, i, z]) === 'rod' ? R.holds(st, s, i, z) : -1; return { m: [0, i, z], x: X(s[i] + z), y: y(st, i), ...(r >= 0 ? { bx: X(s[st.rods[r][1]]), by: LANE(r) } : { bx: X(s[i]) + z * 24, by: y(st, i) }) }; }) })),
  ...st.rods.map((_, r) => ({ id: 'r' + r, x: 24, y: LANE(r), w: 40, h: 46, tap: [1, r] })), ...(st.hand ? [{ id: 'm', x: STAND[s.at(-1)][0], y: STAND[0][1] - 24, w: 44, h: 56, d: 20, say: 'mate', to: [0, 1].filter(k => k !== s.at(-1)).map(k => ({ m: ['by', k], x: STAND[k][0], y: STAND[k][1] - 24 })) }] : [])];
const tells = st => [...st.rods.map((_, r) => [230, LANE(r), 380, 50, 'slot']), ...st.carts.map((k, i) => [X(k[2]), y(st, i), 44, 50, 'lock']), ...[0, 1, 2].map(r => [215, RAIL(r), 400, 60, 'rail']), ...(st.gate ? st.gate.slice(1).map((k, j) => [X(k) + (j ? 23 : -23), y(st, st.gate[0]) - 26, 26, 30, 'stops']) : []), [st.hand ? 130 : 215, REST[1], 170, 50, 'place']];
function draw(g, { st, s, p, c }) {
  for (const r of [0, 1, 2]) A.rail(g, X(0) - 26, X(st.size - 1) + 26, RAIL(r), c); for (let k = 0; k < st.size; k++) A.guide(g, X(k), RAIL(0), LANE(st.rods.length - 1) + 24, c);
  st.carts.forEach((k, i) => A.lock(g, X(k[2]), y(st, i), i, s[i] === k[2], c)); if (st.gate) { const [i, a, b] = st.gate; A.stop(g, X(a) - 23, y(st, i), i, 1, c); A.stop(g, X(b) + 23, y(st, i), i, -1, c); }
  st.rods.forEach(([a, b, lo, hi], r) => { const on = R.on(st, s, r), x0 = X(p['c' + a]), x1 = X(p['c' + b]); A.lane(g, 215, LANE(r), c); A.rod(g, x0, x1, lo * STEP, hi * STEP, LANE(r), a, b, c, { on, fit: R.fits(st, s, r), k: p['r' + r] }); A.toggle(g, 24, LANE(r), r + 1, on, c); });
  st.carts.forEach((_, i) => A.cart(g, X(p['c' + i]), y(st, i), i, c)); const w = R.waiting(st, s), rx = st.hand ? 130 : 215; A.rest(g, rx, REST[1], st.rests, w.map(r => r + 1), c);
  if (st.hand) { const k = s.at(-1), r = st.hand[k]; [0, 1].forEach(j => A.tag(g, STAND[j][0] + (j ? 30 : -30), STAND[j][1] - 20, st.hand[j] + 1, j === k, c)); A.friend(g, p.m, STAND[0][1], c, R.on(st, s, r) ? 0 : r + 1); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 0 ? 'creak' : 'hit' });
