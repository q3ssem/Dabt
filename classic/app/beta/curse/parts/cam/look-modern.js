// The strokes of the cam: the rails one under another, a cam at an end of each, the carrier at the side, and the lips of the bolt above.
// Where things stand, so that they can be moved to the place later:
const END = [96, 334], HOLD = [42, 388], LIPY = 62, MATEY = 156, TOP = 204, LOW = 510, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const Y = (st, i) => TOP + (LOW - TOP) * i / (st.rails.length - 1), LX = (st, l) => 215 + (l - (st.up.length - 1) / 2) * 66, CX = (st, i, j) => 215 + (j - (st.rails[i].length - 1) / 2) * 62;
const pose = (st, s) => ({ ...Object.fromEntries([...s.at.map((e, i) => ['c' + i, END[e]]), ...s.up.map((v, l) => ['u' + l, v])]), hx: HOLD[s.at[s.hold]], hy: Y(st, s.hold), ...(s.eye >= 0 ? { e: LX(st, s.eye) } : {}) });
const handles = (st, s) => [...s.at.map((e, i) => ({ id: 'c' + i, x: END[e], y: Y(st, i), w: 42, h: 42, to: [{ m: [0, i], x: END[1 - e], y: Y(st, i), bx: i === s.hold ? stop(st, s, i) : HOLD[e], by: Y(st, i) }], mark: i === s.hold, d: 24 })),
  { id: 'hold', x: HOLD[s.at[s.hold]], y: Y(st, s.hold), w: 46, h: 48, to: st.rails.flatMap((_, i) => i === s.hold ? [] : [{ m: [1, i], x: HOLD[s.at[s.hold]], y: Y(st, i), bx: HOLD[s.at[s.hold]], by: Y(st, i) }]), d: 25 }, ...(s.eye >= 0 ? [{ id: 'eye', x: LX(st, s.eye), y: MATEY - 26, w: 40, h: 58, say: 'mate', d: 18, to: st.up.flatMap((_, l) => l === s.eye ? [] : [{ m: [2, l], x: LX(st, l), y: MATEY - 26 }]) }] : [])];
const stop = (st, s, i) => { const r = R.run(st, s, i); return 'stop' in r ? CX(st, i, st.rails[i].findIndex(([w, l]) => !w && l === r.stop)) : 215; };
const shutEnd = st => st.back ? [HOLD[1 - st.back[1]], Y(st, st.back[0]) - 30] : null;
const tells = st => [...st.up.map((_, l) => [LX(st, l), LIPY, 48, 64, 'lip', ...st.rails.flatMap((r, i) => r.flatMap(([, k], j) => k === l ? [[CX(st, i, j), Y(st, i), 44, 52]] : []))]), ...st.rails.flatMap((r, i) => r.map(([w, l], j) => [CX(st, i, j), Y(st, i), 44, 52, w ? 'nub' : 'bar', [LX(st, l), LIPY, 48, 64]])), ...(st.back ? [[...shutEnd(st), 30, 30, 'lock']] : []), [HOLD[st.rest[1]], Y(st, st.rest[0]), 42, 42, 'star']];
function draw(g, { st, s, p, c, hold }) {
  st.up.forEach((_, l) => A.lip(g, LX(st, l), LIPY, l, p['u' + l], c)); A.star(g, HOLD[st.rest[1]], Y(st, st.rest[0]), c);
  st.rails.forEach((r, i) => { const y = Y(st, i); A.rail(g, y, ...END, c); r.forEach(([w, l], j) => w ? A.nub(g, CX(st, i, j), y, l, w, c) : A.bar(g, CX(st, i, j), y, l, p['u' + l], c)); A.cam(g, p['c' + i], y, c, i === s.hold); });
  if (st.back) A.shut(g, ...shutEnd(st), c); A.carrier(g, hold === 'c' + s.hold ? HOLD[0] + (p['c' + s.hold] - END[0]) / (END[1] - END[0]) * (HOLD[1] - HOLD[0]) : p.hx, p.hy, p.hx < 215, c, hold === 'hold'); if (s.eye >= 0) A.friend(g, p.e, MATEY, c);
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a ? 'hit' : 'creak' });
