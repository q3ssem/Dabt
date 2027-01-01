// The pocket of waiting: two rows with their heads up, the pockets between them, the way out above with the order that is asked for.
// Where things stand, so that they can be moved to the place later:
const ROWX = [78, 352], HEAD = 176, PITCH = 47, PX = 215, PY = i => 214 + i * 92, OUT = [215, 118], LIST = 44, STAND = [[172, 552], [258, 552]], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const where = (st, s, x) => { for (const r of [0, 1]) { const i = s.rows[r].indexOf(x); if (i >= 0) return [ROWX[r], HEAD + i * PITCH]; } const p = s.in.findIndex(q => q && q[0] === x); return p >= 0 ? [PX, PY(p)] : [OUT[0], OUT[1]]; };
const pose = (st, s) => { const p = {}; st.signs.forEach((_, x) => { [p[x + '.x'], p[x + '.y']] = where(st, s, x); }); if (st.slim) p.m = STAND[s.by][0]; return p; };
const handles = (st, s) => [...[0, 1].flatMap(r => s.rows[r].length ? [{ id: String(s.rows[r][0]), x: ROWX[r], y: HEAD, w: 96, h: 44, free: true, r: r ? Math.PI : 0, d: 50, mark: true, say: 'piece', to: [...st.pockets.map((_, p) => ({ m: [r, p], x: PX, y: PY(p), w: 96, h: 42 })), { m: [r, 'out'], x: OUT[0], y: OUT[1], w: 104, h: 48 }] }] : []),
  ...s.in.flatMap((q, p) => q ? [{ id: String(q[0]), x: PX, y: PY(p), w: 96, h: 44, free: true, mark: false, say: st.turn === p ? 'turner' : 'inside', to: [{ m: ['back', p], x: ROWX[R.home(st, s, p)], y: HEAD - (s.rows[R.home(st, s, p)].length ? 30 : 0), w: 96, h: 42, r: 110 }] }] : []), ...(st.slim ? [{ id: 'm', x: STAND[s.by][0], y: STAND[0][1] - 24, w: 42, h: 56, d: 20, say: 'mate', to: [0, 1].filter(k => k !== s.by).map(k => ({ m: ['by', k], x: STAND[k][0], y: STAND[k][1] - 24 })) }] : [])];
const tells = (st, s) => [...[0, 1].flatMap(r => s.rows[r].slice(1).map((_, i) => [ROWX[r], HEAD + (i + 1) * PITCH, 96, 42, 'behind'])), ...st.pockets.map((_, p) => [PX, PY(p) + 12, 110, 74, st.turn === p ? 'turner' : st.slim?.includes(p) ? 'slimmed' : 'pocket']), [OUT[0], OUT[1], 110, 52, 'out'], [215, LIST, 380, 44, 'list']];
function draw(g, { st, s, p, c, hold }) {
  for (const r of [0, 1]) A.lane(g, ROWX[r], HEAD - 30, H - 14, c); A.exit(g, ...OUT, c); A.list(g, 215, LIST, st.out, st.signs, s.out, c);
  st.pockets.forEach((l, i) => { const k = st.slim ? st.slim.indexOf(i) : -1; A.pocket(g, PX, PY(i), l, c, { turn: st.turn === i, slim: k, open: k === s.by, to: R.home(st, s, i) }); });
  if (st.slim) { [0, 1].forEach(k => A.tag(g, STAND[k][0] + (k ? 28 : -28), STAND[k][1] - 20, k, s.by === k, c)); A.friend(g, p.m, STAND[0][1], c); }
  const heads = [s.rows[0][0], s.rows[1][0], ...s.in.map(q => q?.[0])], L = st.signs.map((_, x) => x).sort((a, b) => (String(a) === hold) - (String(b) === hold)); for (const x of L) { if (st.out.slice(0, s.out).includes(x)) { const d = Math.hypot(p[x + '.x'] - OUT[0], p[x + '.y'] - OUT[1]); if (d < 8) continue; } A.piece(g, p[x + '.x'], p[x + '.y'], x + 1, st.signs[x], c, { front: heads.includes(x), want: st.out[s.out] === x, up: String(x) === hold }); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([, b]) => b === 'out' ? 'creak' : 'hit' });
