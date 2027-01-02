// The cushions of the gasket: six cushions in a ring, each with the scale of its own pressure, the clamp on one of them, and the four presses below.
// A key that is held shows on the ring itself what it would do, or which cushion stops it; lifting the finger does it, sliding off does nothing. Then the pressure goes along the ring, out of the ones that are let out and into the ones that are pressed.
// Where things stand, so that they can be moved to the place later:
const CX = 215, CY = 184, RX = 142, RY = 128, CARD = i => 62 + i * 102, CY2 = 464, H = 566, LONG = .62;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const P = st => st.pads.length, pad = i => { const a = -Math.PI / 2 + i * Math.PI / 3; return [CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]; }, within = (st, s, i) => s[i] >= st.range[i][0] && s[i] <= st.range[i][1];
/** the cushions that hold a key back: one, or those under the hand of the mate */
const holds = (st, s, m) => { const w = R.why(st, s, m); return !w ? null : w === 'eye' ? ['hand', st.eye[s[P(st) + 1]]] : [R.stops(st, s, m)]; };
const pose = (st, s) => { const [x, y] = pad(st.clamp[s[P(st)]]); return { ...Object.fromEntries(st.pads.map((_, i) => ['v' + i, s[i]])), 'c.x': x, 'c.y': y - 32 }; };
const handles = (st, s) => { const n = P(st), at = st.clamp[s[n]], [x, y] = pad(at); return [...st.presses.flatMap((_, i) => [1, -1].map(z => { const k = holds(st, s, [i, z]), [bx, by] = k ? pad(k.at(-1)) : [CARD(i), CY2]; return { id: 'q' + i + z, x: CARD(i), y: CY2 - z * 56, w: 84, h: 44, tap: [i, z], touch: [bx, by], stay: true, mark: !k }; })),
  { id: 'c', x, y: y - 32, w: 52, h: 34, free: true, r: 0, d: 30, say: 'clamps', to: st.clamp.map((_, k) => k).filter(k => k !== s[n]).map(k => { const [a, b] = pad(st.clamp[k]); return { m: ['clamp', k], x: a, y: b - 32, w: 56, h: 36, r: 70 }; }) }, ...(st.eye ? [{ id: 'm', x: CX, y: CY, w: 54, h: 66, tap: ['by', 1 - s[n + 1]] }] : []),
  // a cushion does nothing by itself: under the finger it lights the keys that press it
  ...st.pads.map((_, i) => ({ id: 'P' + i, x: pad(i)[0], y: pad(i)[1] + 6, w: 92, h: 50, say: 'pad', mark: false, under: .5, also: st.presses.flatMap((q, k) => q.filter(([j]) => j === i).map(([, d]) => [CARD(k), CY2 - Math.sign(d) * 56, 80, 38])) }))]; };
const tells = st => st.presses.map((_, i) => [CARD(i), CY2, 92, 66, st.bar && st.bar[2] >> i & 1 ? 'barred' : 'press']);
// what was done last, and how long ago: the pressure is on its way only while the board still is as that left it
let run = null;
/** the way along the ring from one cushion to another, the shorter one */
const path = (a, b, n) => { const f = (b - a + n) % n, z = f <= n / 2 ? 1 : -1, o = [pad(a)]; for (let i = a; i !== b;) { i = (i + z + n) % n; o.push(pad(i)); } return o; };
function after(api, m, a, s) {
  const st = api.st, n = P(st), L = typeof m[0] === 'number' ? R.does(st, a, m) : [], give = L.filter(l => l[1] < 0), take = L.filter(l => l[1] > 0), far = (p, q) => Math.min((p - q + n) % n, (q - p + n) % n), near = (p, O) => O.reduce((b, l) => far(l[0], p) < far(b[0], p) ? l : b)[0];
  const ways = give.length && take.length ? [...give.map(([p]) => [p, near(p, take)]), ...take.filter(([q]) => !give.some(([p]) => near(p, take) === q)).map(([q]) => [near(q, give), q])].map(([p, q]) => path(p, q, n)) : [];
  run = { s, a, t: api.calm.matches ? 9 : 0, L, ways, home: st.pads.map((_, i) => i).filter(i => within(st, s, i) && !within(st, a, i)), shut: m[0] === 'clamp' && s[n] === st.clamp.length - 1 };
  const at = run.t ? 0 : LONG * .8; run.home.forEach((_, i) => { api.snd.tone(330 + i * 62, .45, .13, at + i * .09); api.snd.tone(495 + i * 93, .5, .08, at + i * .09 + .05); }); if (run.shut) api.snd.tone(262, .5, .14);
}
const alive = dt => { if (run && run.t < 1.5) run.t += dt; return !!run && run.t < 1.5; };
function draw(g, { st, s, p, c, now, grab, aim }) {
  const n = P(st), L = st.pads.map((_, i) => pad(i)), go = run?.s === s && run.t < 1.5 ? run : null, k = go ? Math.min(1, go.t / LONG) : 1, ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // the ones that are let out go first, and the ones that are pressed follow when the pressure comes
  const part = i => { const l = go?.L.find(l => l[0] === i); return l ? ease(l[1] < 0 ? k / .45 : (k - .55) / .45) : 1; }, val = i => go && go.L.some(l => l[0] === i) ? go.a[i] + (s[i] - go.a[i]) * part(i) : p['v' + i], here = i => part(i) > .9 ? s[i] : go.a[i];
  const key = /^q(\d)(-?1)$/.exec(grab || ''), m = key && [+key[1], +key[2]], would = m ? R.does(st, s, m) : [], held = m && holds(st, s, m), on = /^P(\d)$/.exec(grab || ''), ask = on ? +on[1] : -1, beat = now ? .5 + Math.sin(now / 150) / 2 : .5;
  A.ring(g, L, L.map((_, i) => { const j = (i + 1) % n; return [i, j].every(i => here(i) >= st.range[i][0] && here(i) <= st.range[i][1]); }), c);
  st.pads.forEach((_, i) => { const e = st.eye ? st.eye.indexOf(i) : -1, q = part(i); A.cushion(g, ...L[i], i, val(i), st.range[i], here(i), c, { socket: st.clamp.includes(i), last: st.clamp.at(-1) === i, least: st.bar?.[0] === i ? st.bar[1] : -1, swell: q < 1 ? Math.sin(q * Math.PI) * (go.L.find(l => l[0] === i)[1] > 0 ? 1 : -1) : 0 }); if (e >= 0) A.palm(g, L[i][0] + 41, L[i][1] - 24, e === s[n + 1], c); });
  if (go && k < 1) for (const w of go.ways) A.flow(g, w, k, c);
  if (m) { for (const [i, d] of would) if (!held?.includes(i)) A.foresee(g, ...L[i], s[i], held ? 0 : d, false, held ? 0 : beat, c); for (const i of held || []) if (i !== 'hand') A.foresee(g, ...L[i], s[i], would.find(l => l[0] === i)?.[1] || 0, true, beat, c); } if (ask >= 0) A.foresee(g, ...L[ask], s[ask], 0, false, beat, c);
  if (st.eye) A.friend(g, CX, CY + 28, c, L[st.eye[s[n + 1]]]); const shake = held && R.why(st, s, m) === 'clamp' && now ? Math.sin(now / 40) * 2.4 : 0; A.clamp(g, p['c.x'] + shake, p['c.y'], s[n] === st.clamp.length - 1, c);
  if (go) { const t = (go.t - LONG * .85) / .6; if (t > 0 && t < 1) for (const i of go.home) A.bloom(g, ...L[i], t); if (go.shut && go.t < .6) A.bloom(g, p['c.x'], p['c.y'], go.t / .6, 62, 40); }
  // while the clamp is carried over a place, the keys already show what it would stop there
  const q = aim ? R.apply(st, s, aim) : s; st.presses.forEach((l, i) => { const shut = st.bar && st.bar[2] >> i & 1, d = ask >= 0 ? l.find(([j]) => j === ask)?.[1] || 0 : 0; A.press(g, CARD(i), CY2, l, n, c, { bar: shut ? [st.bar[0], st.bar[1], s[st.bar[0]] >= st.bar[1]] : null, back: [1, -1].map(z => holds(st, q, [i, z])), held: m && m[0] === i ? m[1] : 0, ask: d, far: ask >= 0 && !d }); });
}
export default frame({ R, SAY, H, pose, handles, tells, draw, after, alive, hear: ([a]) => a === 'clamp' || a === 'by' ? 'hit' : 'creak' });
