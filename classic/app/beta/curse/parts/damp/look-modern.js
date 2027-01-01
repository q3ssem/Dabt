// The memory of the water: a wall of panels that the tide wets from below, the sponge that rides over it, and the two keys of the tide at the side.
// Where things stand, so that they can be moved to the place later:
const X0 = 60, DX = 79, KEYX = 389, H = 566, G = st => st.next ? { y: 74, d: 88, h: 78, k: [180, 240] } : { y: 84, d: 110, h: 98, k: [230, 294] }, W = 72, TAB = [[118, 484], [312, 484]], MATE = [215, 522];
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const X = c => X0 + DX * (c & 3), Y = (st, c) => G(st).y + G(st).d * (c >> 2), level = (st, w) => G(st).y + G(st).d * (3.5 - w) + 1, on = (st, c) => st.wall[c] !== '#';
const all = [...Array(16).keys()];
const pose = (st, s) => ({ w: level(st, s[0]), 's.x': X(s[2]), 's.y': Y(st, s[2]), ...(st.lid ? { lx: X(s[3]), ly: Y(st, s[3]) } : {}), ...Object.fromEntries(all.slice(4).filter(c => on(st, c)).map(c => ['p' + c, s[1] >> c & 1])) });
const handles = (st, s) => [{ id: 's', x: X(s[2]), y: Y(st, s[2]), w: 52, h: 44, free: true, d: 24, say: 'wipe', to: all.filter(c => on(st, c) && c !== s[2]).map(c => ({ m: [1, c], x: X(c), y: Y(st, c) })) },
  ...[1, -1].map(d => ({ id: 'w' + d, x: KEYX, y: G(st).k[d < 0 ? 1 : 0], w: 48, h: 48, tap: [0, d] })), ...(st.lid ? [{ id: 'lid', x: X(s[3]), y: Y(st, s[3]), w: W, h: G(st).h, say: 'lid', under: .2, d: 16, to: st.lid.filter(c => c !== s[3]).map(c => ({ m: [2, c], x: X(c), y: Y(st, c) })) }] : []), ...(st.next && !s[4] ? [{ id: 'm', x: MATE[0], y: MATE[1] - 30, w: 50, h: 66, tap: [3, 0], ay: 12 }] : [])];
const tells = (st, s) => [...all.filter(c => on(st, c)).map(c => [X(c), Y(st, c), W, c < 4 ? 50 : G(st).h, c < 4 ? 'ledge' : R.want(st, s)[c] === 'o' ? 'wet' : 'dry']), ...(st.next ? [[...TAB[0], 92, 66, 'tablets', [...TAB[1], 92, 66]], [...TAB[1], 92, 66, 'tablets', [...TAB[0], 92, 66]], [MATE[0], MATE[1] - 30, 50, 66, 'mate']] : [])];
function draw(g, { st, s, p, c, now, hold }) {
  A.ledge(g, 20, 344, Y(st, 0), c); const want = R.want(st, s), h = G(st).h; for (const k of all.slice(4)) if (on(st, k)) A.panel(g, X(k), Y(st, k), W, h, p['p' + k], want[k], (want[k] === 'o') === !!(s[1] >> k & 1), c);
  if (st.lid) { for (const k of st.lid) A.stop(g, X(k), Y(st, k), W, h, c); A.cover(g, p.lx, p.ly, W, h, c); } A.water(g, 14, p.w, 336, level(st, 0) + 22 - p.w, c, now); A.sponge(g, p['s.x'], p['s.y'], c, hold === 's');
  [1, -1].forEach((d, i) => A.key(g, KEYX, G(st).k[i], d > 0, c, s[0] + d < 0 || s[0] + d > 3)); if (st.next) { A.tablet(g, ...TAB[0], st.wall, c, !s[4], !!s[4]); A.tablet(g, ...TAB[1], st.next, c, !!s[4], false); A.friend(g, ...MATE, c); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 0 ? 'wave' : a === 1 ? 'dull' : 'hit' });
