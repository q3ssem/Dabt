// The mouth of the hollow: two hollows below, the pegs above. A tool at an open mouth is dragged to a peg, and from a peg back to a mouth.
// Where things stand, so that they can be moved to the place later:
const WX = [122, 318], FOOT = 524, STEP = 48, TOP = 322, PEGS = [[72, 84], [215, 84], [358, 84], [72, 190]], TRAY = [122, 318], TRAYY = 212, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const pegs = st => st.pegs.length === 2 ? [[122, 84], [318, 84]] : PEGS, roof = (st, h) => FOOT - st.room[h] * STEP, slot = (st, h, i) => FOOT - STEP * (i + .5);
const spot = (st, s, w, i) => w[0] === 'h' ? [WX[+w[1]], slot(st, +w[1], i)] : w === 't' ? [TRAY[s.by] , TRAYY] : pegs(st)[+w.slice(1)];
const at = (st, s, t) => { const w = R.where(s, t); return spot(st, s, w, w[0] === 'h' ? s.in[+w[1]].indexOf(t) : 0); };
/** where a tool let go at a hollow would lie: just outside its open mouth */
const mouth = (st, s, h) => h === 0 && s.lid ? [WX[0], FOOT + 8] : [WX[h], Math.max(roof(st, h) - 4, slot(st, h, Math.min(s.in[h].length, st.room[h] - 1)))];
const lidY = (st, l) => l ? roof(st, 0) - 10 : FOOT + 10;
function pose(st, s) { const p = {}; st.tools.forEach((_, t) => { [p[t + '.x'], p[t + '.y']] = at(st, s, t); }); if (st.lid) p.lid = lidY(st, s.lid); if (st.tray) p.by = TRAY[s.by]; return p; }
function handles(st, s) {
  const o = st.tools.map(([n], t) => { const [x, y] = at(st, s, t), w = R.where(s, t), deep = w[0] === 'h' && R.first(s, +w[1]) !== t, to = []; for (const h of [0, 1]) if (w !== 'h' + h) { const [a, b] = mouth(st, s, h); to.push({ m: [t, 'h' + h], x: a, y: b, w: 104, h: 40 }); } pegs(st).slice(0, st.pegs.length).forEach(([a, b], p) => { if (w !== 'p' + p) to.push({ m: [t, 'p' + p], x: a, y: b, w: 104, h: 40 }); }); if (st.tray && w !== 't') to.push({ m: [t, 't'], x: TRAY[s.by], y: TRAYY, w: 104, h: 40 }); return { id: String(t), x, y, w: 104, h: 42, free: true, r: Math.PI / 2, d: 20, ax: 2, to, say: t ? 'tool' : 'star', mark: !deep }; });
  if (st.lid) o.push({ id: 'lid', x: WX[0] - 46, y: lidY(st, s.lid), w: 46, h: 20, tap: ['lid'], under: .3 }); if (st.tray) o.push({ id: 'by', x: TRAY[s.by] + (s.by ? 74 : -74), y: TRAYY + 4, w: 44, h: 64, tap: ['by'] }); return o;
}
const tells = (st, s) => [...pegs(st).slice(0, st.pegs.length).map(([x, y]) => [x, y + 14, 112, 80, 'peg']), ...[0, 1].map(h => [WX[h], (roof(st, h) + FOOT) / 2, 150, FOOT - roof(st, h), 'well']), ...(st.lid ? [[WX[0], lidY(st, s.lid), 140, 20, 'lid']] : [])];
function draw(g, { st, s, p, c, hold }) {
  for (const h of [0, 1]) { A.well(g, WX[h], roof(st, h), FOOT, h, c, h === 0 && st.lid ? [1, 1] : [1, 0]); for (let i = 1; i < st.room[h]; i++) A.shelf(g, WX[h], FOOT - i * STEP, c); }
  if (st.lid) A.lid(g, WX[0], p.lid, c); pegs(st).slice(0, st.pegs.length).forEach(([x, y], i) => A.peg(g, x, y, st.pegs[i], c)); if (st.tray) { A.friend(g, p.by + (p.by - 220) / 98 * 74, TRAYY + 36, c); A.tray(g, p.by, TRAYY, c); }
  const L = st.tools.map((_, t) => t); if (hold !== null && +hold >= 0) { L.splice(+hold, 1); L.push(+hold); } for (const t of L) A.tool(g, p[t + '.x'], p[t + '.y'], st.tools[t][0], st.tools[t][1], !t, c, { up: String(t) === hold });
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([t]) => t === 'lid' ? 'creak' : 'hit' });
