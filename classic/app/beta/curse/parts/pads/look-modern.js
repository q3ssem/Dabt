// The cushions of the gasket: six cushions in a ring, each with the scale of its own pressure, the clamp on one of them, and the four presses below.
// Where things stand, so that they can be moved to the place later:
const CX = 215, CY = 180, RX = 142, RY = 128, CARD = i => 62 + i * 102, CY2 = 464, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const P = st => st.pads.length, pad = i => { const a = -Math.PI / 2 + i * Math.PI / 3; return [CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]; };
const pose = (st, s) => { const [x, y] = pad(st.clamp[s[P(st)]]); return { ...Object.fromEntries(st.pads.map((_, i) => ['v' + i, s[i]])), 'c.x': x, 'c.y': y - 32 }; };
const handles = (st, s) => { const n = P(st), at = st.clamp[s[n]], [x, y] = pad(at); return [...st.presses.flatMap((_, i) => [1, -1].map(z => { const k = R.stops(st, s, [i, z]), [bx, by] = k < 0 ? [CARD(i), CY2] : pad(k); return { id: 'q' + i + z, x: CARD(i), y: CY2 - z * 56, w: 84, h: 44, tap: [i, z], touch: [bx, by] }; })),
  { id: 'c', x, y: y - 32, w: 52, h: 34, free: true, r: 0, d: 30, say: 'clamps', to: st.clamp.map((_, k) => k).filter(k => k !== s[n]).map(k => { const [a, b] = pad(st.clamp[k]); return { m: ['clamp', k], x: a, y: b - 32, w: 56, h: 36, r: 70 }; }) }, ...(st.eye ? [{ id: 'm', x: CX, y: CY, w: 54, h: 66, tap: ['by', 1 - s[n + 1]] }] : [])]; };
const tells = st => [...st.pads.map((_, i) => [...pad(i), 92, 62, 'pad']), ...st.presses.map((_, i) => [CARD(i), CY2, 92, 66, st.bar && st.bar[2] >> i & 1 ? 'barred' : 'press'])];
function draw(g, { st, s, p, c }) {
  const n = P(st), L = st.pads.map((_, i) => pad(i)); A.ring(g, L, c); st.pads.forEach((_, i) => { const e = st.eye ? st.eye.indexOf(i) : -1; A.cushion(g, ...L[i], i, p['v' + i], st.range[i], s[i], c, { socket: st.clamp.includes(i), last: st.clamp.at(-1) === i, least: st.bar?.[0] === i ? st.bar[1] : -1 }); if (e >= 0) A.palm(g, L[i][0] + 41, L[i][1] - 24, e === s[n + 1], c); });
  if (st.eye) A.friend(g, CX, CY + 28, c, L[st.eye[s[n + 1]]]); A.clamp(g, p['c.x'], p['c.y'], s[n] === st.clamp.length - 1, c);
  st.presses.forEach((q, i) => { const shut = st.bar && st.bar[2] >> i & 1; A.press(g, CARD(i), CY2, q, n, c, { bar: shut ? [st.bar[0], st.bar[1], s[st.bar[0]] >= st.bar[1]] : null, can: [1, -1].map(z => !R.why(st, s, [i, z])) }); });
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 'clamp' || a === 'by' ? 'hit' : 'creak' });
