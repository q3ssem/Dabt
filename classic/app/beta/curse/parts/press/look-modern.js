// The tongue under pressure: four plungers, one under another, each slid along under its window; the props in the gaps between them; the tongues below.
// Where things stand, so that they can be moved to the place later:
const WIN = 215, W = 58, ROW = i => 82 + i * 92, GAP = k => 36 + k * 92, PROP = 74, SIDE = 340, TONGUE = t => 215 + (t - 1.5) * 84, TY = 484, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const n = st => st.load.length, load = (st, s, t) => st.load.filter((l, p) => l[s[p]]?.includes(t)).length, feet = k => GAP(k) + 25;
const pose = (st, s) => ({ ...Object.fromEntries(st.load.map((_, i) => ['d' + i, s[i]])), ...Object.fromEntries(st.props.flatMap((_, i) => [[`q${i}.x`, PROP], [`q${i}.y`, GAP(s[n(st) + i])]])), ...Object.fromEntries([0, 1, 2, 3].map(t => ['t' + t, load(st, s, t) ? 0 : 1])), ...(st.side ? { m: feet(st.side[s.at(-1)]) } : {}) });
const handles = (st, s) => [...st.load.map((_, i) => ({ id: 'd' + i, x: WIN, y: ROW(i), w: 190, h: 42, say: 'plunger', d: 40, under: .12, to: [1, -1].map(z => { const b = st.bolts.find(([p, k, t]) => p === i && k === Math.max(s[i], s[i] + z) && R.loaded(st, s, t)); return { m: [0, i, z], x: WIN + z * W, y: ROW(i), ...(b ? { bx: WIN - z * W / 2 + z * 10, by: ROW(i) } : {}) }; }) })),
  ...st.props.map((_, i) => { const r = s[n(st) + i]; return { id: 'q' + i, x: PROP, y: GAP(r), w: 54, h: 46, free: true, r: Math.PI / 2, d: 16, say: 'prop', to: st.load.concat(0).map((_, k) => k).filter(k => k !== r).map(k => ({ m: [1, i, k], x: PROP, y: GAP(k), r: 44, w: 54, h: 46 })) }; }),
  ...(st.side ? [{ id: 'm', x: SIDE, y: GAP(st.side[s.at(-1)]), w: 44, h: 50, d: 22, say: 'mate', to: [0, 1].filter(k => k !== s.at(-1)).map(k => ({ m: ['by', k], x: SIDE, y: GAP(st.side[k]) })) }] : [])];
const tells = st => [...[0, 1, 2, 3].map(t => [TONGUE(t), TY, 72, 86, 'tongue']), ...st.load.map((_, i) => [WIN, ROW(i), 400, 44, 'plunger']), ...Array.from({ length: n(st) + 1 }, (_, k) => [PROP, GAP(k), 64, 46, 'rest']), ...(st.clip ? [[28, GAP(st.clip[1]), 40, 44, 'clip'], [28, ROW(st.clip[0]), 40, 44, 'clip']] : [])];
function draw(g, { st, s, p, c, hold }) {
  const N = n(st), held = (i, q = s) => st.props.some((_, j) => q[N + j] === i || q[N + j] === i + 1) || !!st.side && [i, i + 1].includes(st.side[s.at(-1)]); A.wall(g, 414, ROW(0) - 34, ROW(N - 1) + 34, c); for (let k = 0; k <= N; k++) A.rest(g, PROP, GAP(k), c);
  if (st.clip) A.clip(g, 24, ROW(st.clip[0]), GAP(st.clip[1]), c, !R.stands(st, s, st.clip[1]));
  st.load.forEach((l, i) => { const x = WIN + p['d' + i] * W; A.spring(g, x + W / 2 + 4, 408, ROW(i), c); A.plunger(g, x, ROW(i), W, l, s[i], c, held(i)); A.window(g, WIN, ROW(i), W, c); }); st.bolts.forEach(([i, k, t]) => A.bolt(g, WIN + (p['d' + i] - k + .5) * W, ROW(i), t, R.loaded(st, s, t), c));
  for (const t of [0, 1, 2, 3]) A.tongue(g, TONGUE(t), TY - p['t' + t] * 12, t, load(st, s, t), c);
  if (st.side) { st.side.forEach((k, j) => A.tag(g, SIDE + 34, GAP(k), j, s.at(-1) === j, c)); A.friend(g, SIDE, p.m, c); } const L = st.props.map((_, i) => i).sort((a, b) => (hold === 'q' + a) - (hold === 'q' + b)); for (const i of L) A.prop(g, p[`q${i}.x`], p[`q${i}.y`], c);
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 0 ? 'creak' : 'hit' });
